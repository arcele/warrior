<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { ArchiveEvent } from '../../archive/models';
	import { useResearch } from '../context.svelte';
	import { scopedReferences, researchQuery } from '../collection';
	import { applyResearchEdit, eventExport, type ResearchEdit } from '../edit';
	import { templates } from '../../templates';
	import { encodeLook } from '../../core/serialization';
	import PaintMask from '../../components/PaintMask.svelte';
	import ReferenceViewer from './ReferenceViewer.svelte';
	let { event }: { event: ArchiveEvent } = $props();
	const research = useResearch();
	let appId = $state('');
	let lookId = $state('');
	let name = $state('');
	let description = $state('');
	let message = $state('');
	let busy = $state(false);
	let selectionKey = '';
	$effect.pre(() => {
		const key = [
			event.id,
			page.url.searchParams.get('appearance'),
			page.url.searchParams.get('archiveLook')
		].join('/');
		if (key === selectionKey) return;
		selectionKey = key;
		const app =
			event.appearances.find((app) => app.id === page.url.searchParams.get('appearance')) ??
			event.appearances[0];
		appId = app.id;
		lookId =
			app.looks.find((look) => look.id === page.url.searchParams.get('archiveLook'))?.id ??
			app.looks[0].id;
	});
	let app = $derived(event.appearances.find((item) => item.id === appId) ?? event.appearances[0]);
	let look = $derived(app.looks.find((item) => item.id === lookId) ?? app.looks[0]);
	let context = $derived({ eventId: event.id, appearanceId: app.id, lookId: look.id });
	let template = $derived(
		look.configuration
			? Object.values(templates).find(
					(template) =>
						template.id === look.configuration!.templateId &&
						template.version === look.configuration!.templateVersion
				)
			: undefined
	);
	let share = $derived(
		look.configuration ? encodeLook(look.configuration, Object.values(templates)) : null
	);
	async function addLook() {
		busy = true;
		message = '';
		try {
			const edit: ResearchEdit = {
				action: 'create-look',
				appearanceId: app.id,
				lookId: name.trim(),
				...(description.trim() ? { description: description.trim() } : {})
			};
			if (research.snapshot.writable)
				await research.save(event.id, edit, research.snapshot.revisions[event.id]);
			else {
				const next = applyResearchEdit(event, edit, Object.values(templates));
				eventExport(next, Object.values(templates));
				research.drafts = { ...research.drafts, [event.id]: next };
			}
			lookId = name.trim();
			name = '';
			description = '';
			message = research.snapshot.writable
				? 'New look saved to the event file.'
				: 'New look is a session draft. Reconstruct it, then export the event JSON to keep it.';
		} catch (error) {
			message = error instanceof Error ? error.message : 'Could not create look.';
		} finally {
			busy = false;
		}
	}
</script>

<div class="workspace-top">
	<a href={resolve('/collection')}>← Collection</a>
	<p class="eyebrow" style="margin-top:1rem">
		{event.promotion} · {event.eventType} · {event.date}
	</p>
	<h1>{event.name}</h1>
	{#if event.broadcastDate}<p class="muted">Broadcast {event.broadcastDate}</p>{/if}
	<p class="muted">
		{research.snapshot.writable
			? 'Local research · saves update the event JSON file.'
			: 'Static snapshot · export edits for local review; private notes and image references are omitted.'}
	</p>
	{#if research.drafts[event.id]}<p class="notice">
			This event contains an unpersisted session draft. Gallery counts use repository snapshots
			only.
		</p>{/if}
</div>
<div class="selections">
	<label>
		Appearance<select bind:value={appId} onchange={() => (lookId = '')}>
			{#each event.appearances as item (item.id)}<option value={item.id}>
					{item.description}
				</option>{/each}
		</select>
	</label><label>
		Look<select bind:value={lookId}>
			{#each app.looks as item (item.id)}<option value={item.id}>
					{item.description ?? item.id} ({item.id})
				</option>{/each}
		</select>
	</label>
</div>
<div class="workspace-grid">
	<section>
		<h2>{app.description}</h2>
		<span class="badge">{app.broadcastStatus}</span><span class="badge">
			{app.researchStatus}
		</span><span class="badge">Look: {look.verificationStatus}</span>
		{#if look.configuration && template}<div class="saved-preview">
				<PaintMask
					{template}
					colors={look.configuration.paint}
					outline={look.configuration.outline}
				/>
			</div>{:else}<p>
				No reconstruction is saved for this look. Opening the studio starts from editable defaults,
				not historical observations.
			</p>{/if}
		<p>
			<a href={resolve(`/?${researchQuery(context)}`)}>
				{look.configuration ? 'Edit this reconstruction' : 'Start reconstructing this look'} →
			</a>
		</p>
		{#if share?.ok}<p>
				<a href={resolve(`/?look=${share.value}`)}> Open ordinary studio for experimentation ↗ </a>
			</p>{/if}
		<p class="muted">
			The research studio includes notes, verification, reference editing, and save/export controls.
		</p>
		<details>
			<summary>Historical observations and assumptions</summary>
			<pre class="observations">{JSON.stringify(look.observations, null, 2)}</pre>
			{#each look.assumptions ?? [] as assumption, index (index)}<p>{assumption}</p>{/each}
		</details>
		<details>
			<summary>
				Research notes
			</summary>{#each [...(event.notes ?? []), ...(app.notes ?? []), ...(look.notes ?? [])] as note, index (index)}<p>
					{note}
				</p>{:else}<p class="muted">No notes available in this snapshot.</p>{/each}
		</details>
		<form
			class="inline-form"
			onsubmit={(submit) => {
				submit.preventDefault();
				void addLook();
			}}
		>
			<h2 style="width:100%">Another look in this appearance</h2>
			<label>
				New look ID<input
					bind:value={name}
					required
					pattern="[a-z0-9]+(-[a-z0-9]+)*"
					placeholder="entrance"
				/>
			</label><label>Look description<input bind:value={description} /></label><button
				disabled={busy}
				type="submit"
			>
				Create look
			</button>
		</form>
		<p class="notice" role="status">{message}</p>
	</section>
	<ReferenceViewer entries={scopedReferences(event, app, look)} images={research.snapshot.images} />
</div>
