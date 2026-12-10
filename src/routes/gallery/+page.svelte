<script lang="ts">
	import type { PageProps } from './$types';
	import { resolve } from '$app/paths';
	import PaintMask from '#lib/components/PaintMask.svelte';
	import SiteHead from '#lib/components/SiteHead.svelte';
	import { useResearch } from '#lib/research/context.svelte.js';
	import { researchEnabled } from '#lib/research/mode.js';
	import { savedLooks, researchQuery } from '#lib/research/collection.js';
	import { formatEventDate } from '#lib/research/format-date.js';
	import { templates } from '#lib/templates/index.js';
	import { encodeLook } from '#lib/core/serialization.js';
	import { attireCategories } from '#lib/core/attire.js';

	let { data }: PageProps = $props();
	const research = useResearch();
	const registry = Object.values(templates);
	let year = $state('');
	let promotion = $state('');
	let verification = $state('');
	let newest = $state(false);
	let saved = $derived(savedLooks(researchEnabled ? research.snapshot.events : data.gallery));
	let years = $derived([...new Set(saved.map(({ event }) => event.date.slice(0, 4)))].sort());
	let promotions = $derived([...new Set(saved.map(({ event }) => event.promotion))].sort());
	let filtered = $derived(
		saved
			.filter(
				({ event, look }) =>
					(!year || event.date.startsWith(year + '-')) &&
					(!promotion || event.promotion === promotion) &&
					(!verification ||
						(verification === 'verified'
							? look.verificationStatus === 'verified'
							: look.verificationStatus !== 'verified'))
			)
			.sort(
				(a, b) =>
					(newest ? -1 : 1) *
					(a.event.date.localeCompare(b.event.date) || a.look.id.localeCompare(b.look.id))
			)
	);
</script>

<SiteHead page="gallery" />
<main class="research-page">
	<p class="eyebrow">The collection in color</p>
	<h1>Reconstructed looks</h1>
	<p class="muted">
		Saved interpretations from the archive. Verification is tracked separately; defaults are never
		displayed as historical looks.
	</p>
	{#if !saved.length}<div class="empty">
			<h2>The album is ready for its first look.</h2>
			{#if researchEnabled}
				<p>Start with an event and a reference. Save a reconstruction to see it here.</p>
				<a href={resolve('/collection')}>Explore the collection →</a>
			{:else}
				<p>
					Reconstructed looks appear here once research and look verification reach at least partial
					status.
				</p>
				<a href={resolve('/')}>Open the paint studio</a>
			{/if}
		</div>
	{:else}
		<div class="filters">
			<label>
				Year<select bind:value={year}>
					<option value="">All years</option>{#each years as item (item)}<option>
							{item}
						</option>{/each}
				</select>
			</label><label>
				Promotion<select bind:value={promotion}>
					<option value="">All promotions</option>{#each promotions as item (item)}<option>
							{item}
						</option>{/each}
				</select>
			</label><label>
				Verification<select bind:value={verification}>
					<option value="">All reconstructions</option><option value="verified">
						Verified
					</option><option value="unverified">Not yet verified</option>
				</select>
			</label><label>
				Order<select bind:value={newest}>
					<option value={false}>Oldest first</option><option value={true}>Newest first</option>
				</select>
			</label>
		</div>
		<div class="gallery-grid">
			{#each filtered as { event, appearance, look, configuration } (`${event.id}/${appearance.id}/${look.id}`)}
				{@const template = registry.find(
					(item) =>
						item.id === configuration.templateId && item.version === configuration.templateVersion
				)!}
				{@const encoded = encodeLook(configuration, registry)}
				{@const target = { eventId: event.id, appearanceId: appearance.id, lookId: look.id }}
				{#snippet cardContent()}
					<div class="gallery-mask">
						<span class="gallery-mask-art">
							<PaintMask {template} colors={configuration.paint} outline={configuration.outline} />
						</span>
					</div>
					<div class="gallery-details">
						<h2>{event.name}</h2>
						<p class="muted">
							<time datetime={event.date}>{formatEventDate(event.date)}</time> · {event.promotion}
						</p>
						<p>{appearance.description}</p>
						<p class="muted">{look.description ?? look.id}</p>
						<span class="badge">{look.verificationStatus}</span>
						<div class="gallery-attire">
							{#each attireCategories as { id, label } (id)}<span
									title={`${label}: ${configuration.attire[id].join(', ') || 'Absent'}`}
								>
									{label}: {#each configuration.attire[id] as color, index (`${id}-${index}`)}<i
											style:background={color}
											aria-label={color}
										></i>{:else}—{/each}
								</span>{/each}
						</div>
					</div>
				{/snippet}
				<article class="gallery-card" class:research-card={researchEnabled}>
					{#if encoded.ok}
						<a
							class="gallery-card-link"
							href={resolve(`/?look=${encoded.value}&${researchQuery(target, 'galleryEvent')}`)}
							aria-label={`${event.name}: ${appearance.description} (${look.description ?? look.id})`}
						>
							{@render cardContent()}
						</a>
					{:else}
						{@render cardContent()}
					{/if}
					{#if researchEnabled}
						<p class="gallery-edit">
							<a href={resolve(`/?${researchQuery(target)}`)}>Edit research record</a>
						</p>
					{/if}
				</article>
			{/each}
		</div>
		{#if !filtered.length}<p class="empty">No saved looks match these filters.</p>{/if}
	{/if}
</main>

<style>
	.research-page {
		--gallery-card-duration: 160ms;
	}

	.gallery-card {
		--card-emphasis: 0;
		display: flex;
		flex-direction: column;
		position: relative;
		z-index: var(--card-emphasis);
		min-width: 0;
		background: #282732;
		border-radius: 0.5rem;
		box-shadow:
			0 0 0 1px rgb(214 251 148 / calc(var(--card-emphasis) * 0.65)),
			0 0 1rem rgb(214 251 148 / calc(var(--card-emphasis) * 0.25));
		transform: scale(calc(1 + var(--card-emphasis) * 0.03));
		transition:
			transform var(--gallery-card-duration) ease-out,
			box-shadow var(--gallery-card-duration) ease-out;
	}

	.gallery-card:has(:focus-visible) {
		--card-emphasis: 1;
		z-index: 2;
	}

	@media (hover: hover) {
		.gallery-card:hover {
			--card-emphasis: 1;
		}
	}

	.gallery-card-link {
		display: block;
		flex: 1;
		border-radius: inherit;
		color: inherit;
		cursor: pointer;
		text-decoration: none;
	}

	.gallery-details {
		padding: 0.75rem 0.875rem 1rem;
	}

	.research-card .gallery-details {
		padding-bottom: 0.4rem;
	}

	.gallery-edit {
		margin: 0;
		padding: 0 0.875rem 1rem;
	}

	.gallery-details h2 {
		margin: 0 0 0.25rem;
		font-size: 1rem;
	}

	.gallery-details p {
		margin: 0.4rem 0;
	}

	.gallery-details p:last-child {
		margin-bottom: 0;
	}

	.gallery-card .gallery-mask {
		display: block;
		position: relative;
		aspect-ratio: 1;
		padding: 0;
	}

	.gallery-mask-art {
		/* Use the wider margins on desktop while keeping narrow layouts inside the viewport. */
		--mask-overhang: clamp(0.5rem, calc(0.5rem + (100vw - 65rem) / 2), 25%);
		position: absolute;
		inset: calc(0.75rem - var(--card-emphasis) * (0.75rem + var(--mask-overhang)));
		pointer-events: none;
		transition: inset 250ms ease-out calc(var(--card-emphasis) * var(--gallery-card-duration));
	}

	@media (prefers-reduced-motion: reduce) {
		.gallery-card {
			transform: none;
			transition: none;
		}
		.gallery-mask-art {
			inset: 0.75rem;
			transition: none;
		}
	}

	.gallery-attire {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 0.6rem;
		margin: 0.5rem 0;
		font-size: 0.65rem;
		color: #b9b8c5;
	}
	.gallery-attire span {
		display: flex;
		align-items: center;
		gap: 0.2rem;
	}
	.gallery-attire i {
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		border: 1px solid #81818b;
		border-radius: 2px;
	}
</style>
