<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { beforeNavigate } from '$app/navigation';
	import { researchEnabled, localResearchClient } from '#lib/research/mode.js';
	import {
		targetFromQuery,
		findTarget,
		savedLooks,
		type GalleryEvent,
		type ResearchTarget
	} from '#lib/research/collection.js';
	import { useResearch } from '#lib/research/context.svelte.js';
	import GalleryLookDetail from '#lib/research/components/GalleryLookDetail.svelte';
	import ResearchPanel from '#lib/research/components/ResearchPanel.svelte';
	import { page } from '$app/state';
	import PaintMask from '#lib/components/PaintMask.svelte';
	import StudioColorControls from '#lib/components/StudioColorControls.svelte';
	import { attireCategories } from '#lib/core/attire.js';
	import { createDefaultConfiguration, randomizeConfiguration } from '#lib/core/configuration.js';
	import { decodeLook, encodeLook, maxAttireSwatches } from '#lib/core/serialization.js';
	import type { StudioConfiguration } from '#lib/core/models.js';
	import { templates } from '#lib/templates/index.js';

	const defaultTemplate = templates['classic-3'];
	const registry = Object.values(templates);
	let template = $state.raw(defaultTemplate);
	let configuration = $state.raw(createDefaultConfiguration(defaultTemplate));
	let receivedLook: string[] | undefined;
	let editorRevision = $state(0);
	let lookNotice = $state('');
	let shareNotice = $state('');
	let manualLink = $state('');
	let copyRequest = 0;
	let researchTarget = $state<ResearchTarget | null>(null);
	let researchError = $state('');
	let researchDirty = $state(false);
	let researchRequestPending = $state(false);
	const researchState = useResearch();
	let galleryParams = $state.raw<URLSearchParams>();
	let galleryLoadStarted = false;
	let publicGallery = $state.raw<GalleryEvent[]>();
	let galleryLoadFailed = $state(false);
	$effect(() => {
		if (researchEnabled || !galleryParams || galleryLoadStarted) return;
		galleryLoadStarted = true;
		void fetch(resolve('/gallery-data.json'))
			.then(async (response) => {
				if (!response.ok) throw new Error('Could not load the public gallery.');
				publicGallery = (await response.json()) as GalleryEvent[];
			})
			.catch(() => {
				galleryLoadFailed = true;
				galleryLoadStarted = false;
			});
		galleryLoadFailed = false;
	});
	let galleryLook = $derived.by(() => {
		if (!galleryParams) return null;
		let target: ResearchTarget | null;
		try {
			target = targetFromQuery(galleryParams, 'galleryEvent');
		} catch {
			return null;
		}
		if (!target) return null;
		const events = researchEnabled ? researchState.snapshot.events : (publicGallery ?? []);
		const saved = savedLooks(events).find(
			({ event, appearance, look }) =>
				event.id === target.eventId &&
				appearance.id === target.appearanceId &&
				look.id === target.lookId
		);
		if (!saved) return null;
		const encoded = encodeLook(saved.configuration, registry);
		const [payload, ...duplicates] = galleryParams.getAll('look');
		if (!encoded.ok || duplicates.length || !payload) return null;
		if (payload !== encoded.value) {
			const decoded = decodeLook(payload, registry);
			if (!decoded.ok) return null;
			const canonical = encodeLook(decoded.value.configuration, registry);
			if (!canonical.ok || canonical.value !== encoded.value) return null;
		}
		const galleryTemplate = registry.find(
			({ id, version }) =>
				id === saved.configuration.templateId && version === saved.configuration.templateVersion
		);
		return galleryTemplate ? { saved, template: galleryTemplate, payload: encoded.value } : null;
	});
	let researchLoading = $derived(
		!!researchTarget &&
			localResearchClient &&
			!researchState.snapshot.writable &&
			!researchState.error
	);
	let researchSelection = $derived.by(() => {
		if (!researchTarget) return null;
		try {
			return findTarget(researchState.events, researchTarget);
		} catch {
			return null;
		}
	});
	$effect.pre(() => {
		const params = (page.shallow?.url ?? page.url).searchParams;
		galleryParams = params.has('galleryEvent') ? new URLSearchParams(params.toString()) : undefined;
		try {
			const target =
				researchEnabled && !params.has('galleryEvent') ? targetFromQuery(params) : null;
			researchTarget = target;
			if (!target) researchDirty = false;
			researchError = '';
		} catch (error) {
			researchTarget = null;
			researchDirty = false;
			researchError = error instanceof Error ? error.message : 'Invalid research context.';
		}
	});
	beforeNavigate(({ cancel, type }) => {
		if (
			researchRequestPending ||
			(researchDirty && (type === 'leave' || !confirm('Leave this unsaved research draft?')))
		) {
			cancel();
		}
	});
	function loadResearch(value: StudioConfiguration) {
		clearShareFeedback();
		configuration = value;
		template = registry.find(
			(item) => item.id === value.templateId && item.version === value.templateVersion
		)!;
		editorRevision += 1;
	}

	function clearShareFeedback() {
		copyRequest += 1;
		shareNotice = '';
		manualLink = '';
	}

	function editConfiguration(next: StudioConfiguration) {
		clearShareFeedback();
		configuration = next;
	}

	// Effects run in the browser. Read the address bar's URL even during shallow navigation.
	$effect.pre(() => {
		const params = (page.shallow?.url ?? page.url).searchParams;
		if (params.has('galleryEvent') || (researchEnabled && params.has('researchEvent'))) {
			receivedLook = undefined;
			return;
		}
		const values = params.getAll('look');
		if (
			receivedLook?.length === values.length &&
			receivedLook.every((value, i) => value === values[i])
		) {
			return;
		}

		receivedLook = values;

		clearShareFeedback();
		editorRevision += 1;
		lookNotice = '';
		const result = values.length === 1 ? decodeLook(values[0], registry) : undefined;
		if (result?.ok) {
			template = result.value.template;
			configuration = result.value.configuration;
			return;
		}

		template = defaultTemplate;
		configuration = createDefaultConfiguration(defaultTemplate);
		if (values.length > 1) {
			lookNotice = 'This link contains more than one look. Showing defaults.';
		} else if (result && !result.ok) {
			switch (result.error) {
				case 'unsupported-schema':
				case 'unsupported-template':
					lookNotice =
						'This look requires an unsupported configuration or template version. Showing defaults.';
					break;
				case 'payload-too-large':
				case 'json-too-large':
				case 'too-many-swatches':
					lookNotice = 'This look exceeds the sharing limits. Showing defaults.';
					break;
				default:
					lookNotice = 'This look link is invalid. Showing defaults.';
			}
		}
	});

	async function copyLook() {
		clearShareFeedback();
		const request = copyRequest;
		const result = encodeLook(configuration, registry);
		if (!result.ok) {
			shareNotice =
				result.error === 'too-many-swatches'
					? `A shareable look supports up to ${maxAttireSwatches} swatches per attire category.`
					: result.error === 'json-too-large'
						? 'This look is too large to share.'
						: 'This look could not be turned into a link.';
			return;
		}

		const url = new URL(resolve('/'), page.url.origin);
		url.searchParams.set('look', result.value);
		try {
			await navigator.clipboard.writeText(url.href);
			if (request === copyRequest) shareNotice = 'Look link copied.';
		} catch {
			if (request === copyRequest) {
				manualLink = url.href;
				shareNotice = 'Copy the snapshot link below.';
			}
		}
	}
</script>

<svelte:head>
	<title>warrior · Face paint studio</title>
	<meta
		name="description"
		content="Customize Ultimate Warrior face paint and ring attire colors."
	/>
</svelte:head>

<main class:research-active={!!researchTarget}>
	{#if galleryParams}
		{#if galleryLook}
			<GalleryLookDetail {...galleryLook} />
		{:else if !researchEnabled && !publicGallery && !galleryLoadFailed}
			<p class="research-page" role="status">Loading gallery look…</p>
		{:else}
			<section class="research-page">
				<h1>Gallery look unavailable</h1>
				<p>
					{galleryLoadFailed
						? 'The gallery data could not be loaded.'
						: researchEnabled
							? 'This link does not match a saved reconstruction.'
							: 'This link does not match a published reconstruction.'}
				</p>
				<a href={resolve('/gallery')}>Back to gallery</a>
			</section>
		{/if}
	{:else}
		<header>
			<div class="brand">
				<img class="brand-mask" src={asset('favicon.svg')} width="56" height="56" alt="" />
				<div>
					<h1>warrior</h1>
					<p>Ultimate Warrior paint studio</p>
				</div>
			</div>
			<div class="actions">
				<button
					type="button"
					disabled={researchRequestPending}
					onclick={() => editConfiguration(randomizeConfiguration(template, configuration))}
				>
					Randomize
				</button>
				<button
					type="button"
					disabled={researchRequestPending}
					onclick={() => editConfiguration(createDefaultConfiguration(template))}
				>
					Reset All
				</button>
				<button type="button" disabled={researchRequestPending} onclick={copyLook}>
					Copy link
				</button>
			</div>
		</header>

		{#if researchSelection && researchTarget}
			<div class="research-banner">
				<a
					href={resolve(
						`/collection?event=${researchTarget.eventId}&appearance=${researchTarget.appearanceId}&archiveLook=${researchTarget.lookId}`
					)}
				>
					Researching {researchSelection.event.name}
				</a><span>
					{researchSelection.appearance.description} · {researchSelection.look.description ??
						researchSelection.look.id}
				</span>
			</div>
		{/if}
		{#if researchError}<p role="alert">{researchError}</p>{/if}
		<p class="notice" role="status">{lookNotice}</p>
		<p class="notice" role="status">{shareNotice}</p>
		{#if manualLink}
			<label class="manual-link">
				<span>Share URL</span>
				<input
					type="text"
					readonly
					value={manualLink}
					onfocus={(event) => event.currentTarget.select()}
				/>
			</label>
		{/if}

		<div class:research-shell={!!researchTarget}>
			<div
				class="studio"
				inert={researchLoading || researchRequestPending}
				aria-busy={researchLoading || researchRequestPending}
			>
				<div class="preview-column">
					<figure>
						<div class="preview">
							<PaintMask {template} colors={configuration.paint} outline={configuration.outline} />
						</div>
						<figcaption>{template.label}</figcaption>
					</figure>

					<dl class="attire-preview" aria-label="Current ring attire">
						{#each attireCategories as { id, label } (id)}
							<div>
								<dt>{label}</dt>
								<dd>
									{#each configuration.attire[id] as color, index (index)}
										<span class="attire-swatch" style:--swatch={color} title={color}>
											<span class="sr-only">{color} </span>
										</span>
									{:else}
										<span>None</span>
									{/each}
								</dd>
							</div>
						{/each}
					</dl>
				</div>

				{#key editorRevision}
					<StudioColorControls {template} {configuration} onChange={editConfiguration} />
				{/key}
			</div>
			{#if researchTarget}{#key `${researchTarget.eventId}/${researchTarget.appearanceId}/${researchTarget.lookId}`}<ResearchPanel
						target={researchTarget}
						{configuration}
						onLoad={loadResearch}
						onDirtyChange={(value: boolean) => (researchDirty = value)}
						onRequestPending={(value: boolean) => (researchRequestPending = value)}
					/>
				{/key}{/if}
		</div>
	{/if}
</main>

<style>
	.research-banner {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1rem;
		padding: 0.75rem 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.research-banner a {
		color: #d6fb94;
	}
	main.research-active {
		max-width: 85rem;
	}
	.research-shell {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(18rem, 0.7fr);
		gap: 1.5rem;
		align-items: start;
	}
	.research-shell .studio {
		margin-top: 1rem;
	}
	@media (max-width: 1100px) {
		.research-shell {
			grid-template-columns: 1fr;
		}
		.research-shell :global(.research-panel) {
			border-left: 0;
			border-top: 1px solid var(--line);
			padding: 1rem 0 0;
		}
	}
	@media (min-width: 1101px) {
		.research-shell .studio {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
		}
		.research-shell .preview-column {
			position: sticky;
			top: 1rem;
		}
		.research-shell :global(.reference-viewer) {
			margin-top: 1.5rem;
		}
	}

	main {
		max-width: 57rem;
		padding: 1rem clamp(1rem, 3vw, 1.5rem) 1.25rem;
		margin-inline: auto;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: 0.75rem 1rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid var(--line);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.brand-mask {
		display: block;
		width: clamp(3rem, 6vw, 3.5rem);
		height: auto;
		flex-shrink: 0;
		transform: rotate(-12deg);
	}

	h1 {
		margin: 0;
		font-size: 2.75rem;
		line-height: 0.95;
		letter-spacing: -0.045em;
		font-weight: 900;
		font-style: italic;
	}

	header p {
		margin: 0.25rem 0 0;
		color: var(--muted);
		font-size: 0.875rem;
	}

	.studio {
		display: grid;
		gap: clamp(1rem, 3vw, 1.5rem);
		align-items: start;
		margin-top: 1rem;
	}

	.preview-column {
		width: min(100%, clamp(14rem, min(72vw, 45svh), 22rem));
		margin-inline: auto;
	}

	figure {
		margin: 0;
	}

	.preview {
		padding: 0.5rem;
		border: 1px solid var(--line);
		border-radius: 0.5rem;
		background: #666570;
	}

	figcaption {
		margin-top: 0.375rem;
		color: var(--muted);
		font-size: 0.875rem;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	button {
		min-height: var(--target-size);
		padding-inline: clamp(0.5rem, 2.5vw, 1rem);
		border: 1px solid var(--line);
		border-radius: var(--control-radius);
		background: var(--surface);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	button:hover {
		background: var(--surface-hover);
	}

	.notice {
		margin: 0;
		color: var(--muted);
		font-size: 0.875rem;
	}

	.notice:not(:empty),
	.manual-link {
		margin-top: 0.5rem;
	}

	.manual-link {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
	}

	.manual-link input {
		flex: 1;
		min-width: 0;
		min-height: var(--target-size);
		padding-inline: 0.5rem;
		border: 1px solid var(--line);
		border-radius: var(--control-radius);
		background: var(--surface);
		color: var(--ink);
		font:
			1rem ui-monospace,
			monospace;
	}

	.attire-preview {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(3.5rem, 1fr));
		gap: 0.25rem 0.5rem;
		margin: 0.625rem 0 0;
		padding-top: 0.625rem;
		border-top: 1px solid var(--line);
		color: var(--muted);
		font-size: 0.75rem;
	}

	.attire-preview dd {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.1875rem;
		min-height: 0.875rem;
		margin: 0.25rem 0 0;
	}

	.attire-swatch {
		width: 0.875rem;
		height: 0.875rem;
		border: 1px solid var(--swatch-line);
		border-radius: 0.125rem;
		background: var(--swatch);
	}

	@media (min-width: 57rem) {
		.studio {
			grid-template-columns: minmax(0, clamp(20rem, calc(100svh - 23rem), 25rem)) minmax(0, 1fr);
		}

		.preview-column {
			width: 100%;
		}
	}
</style>
