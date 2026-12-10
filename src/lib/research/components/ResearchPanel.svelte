<script lang="ts">
	import { untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { localResearchClient } from '../mode';
	import { useResearch } from '../context.svelte';
	import { findTarget, scopedReferences, type ResearchTarget } from '../collection';
	import {
		applyResearchEdit,
		eventExport,
		hasUnsavedResearchChanges,
		type ResearchEdit
	} from '../edit';
	import { templates } from '../../templates';
	import { createDefaultConfiguration } from '../../core/configuration';
	import type { StudioConfiguration } from '../../core/models';
	import {
		researchStatuses,
		verificationStatuses,
		type ResearchReference
	} from '../../archive/models';
	import ReferenceViewer from './ReferenceViewer.svelte';
	import ReferenceEditor from './ReferenceEditor.svelte';
	let {
		target,
		configuration,
		onLoad,
		onDirtyChange,
		onRequestPending
	}: {
		target: ResearchTarget;
		configuration: StudioConfiguration;
		onLoad: (value: StudioConfiguration) => void;
		onDirtyChange: (value: boolean) => void;
		onRequestPending: (value: boolean) => void;
	} = $props();
	const research = useResearch();
	let loaded = $state('');
	let loadedTarget = '';
	let baselineConfig = $state('');
	let baselineFields = $state('');
	let originalRevision = $state('');
	let hadConfig = $state(false);
	let eventNotes = $state('');
	let appearanceNotes = $state('');
	let lookNotes = $state('');
	let assumptions = $state('');
	let description = $state('');
	let appearanceStatus = $state('unresearched');
	let verification = $state('unverified');
	let statusEdited = $state(false);
	let overwrite = $state(false);
	let refDrafts = $state<{
		event: ResearchReference[];
		appearance: ResearchReference[];
		look: ResearchReference[];
	}>({ event: [], appearance: [], look: [] });
	let refPending = $state(false);
	let notice = $state('');
	let pending = $state<'save' | 'reload' | null>(null);
	let error = $state('');
	let exportJson = $state('');
	let preparedSignature = $state('');
	let exportedSignature = $state('');
	let downloadUrl = $state('');
	let selected = $derived.by(() => {
		try {
			return findTarget(research.events, target);
		} catch {
			return null;
		}
	});
	const lines = (value: string) => value.split('\n').filter((line) => line.trim().length > 0);
	let fields = $derived({
		eventNotes,
		appearanceNotes,
		lookNotes,
		assumptions,
		description,
		appearanceStatus,
		verification,
		statusEdited,
		references: refDrafts
	});
	let signature = $derived(JSON.stringify({ configuration, fields }));
	let configChanged = $derived(JSON.stringify(configuration) !== baselineConfig);
	let dirty = $derived(
		!!loaded &&
			hasUnsavedResearchChanges(
				configChanged || JSON.stringify(fields) !== baselineFields,
				refPending,
				signature,
				exportedSignature
			)
	);
	$effect.pre(() => {
		const key = [
			target.eventId,
			target.appearanceId,
			target.lookId,
			research.snapshot.revisions[target.eventId],
			research.snapshot.writable ? 'local' : 'static'
		].join('/');
		if (key === loaded) return;
		const current = selected;
		if (!current) {
			error =
				'This research target was not found. Return to the collection and choose an existing look.';
			return;
		}
		untrack(() => {
			const { event, appearance, look } = current;
			eventNotes = (event.notes ?? []).join('\n');
			appearanceNotes = (appearance.notes ?? []).join('\n');
			lookNotes = (look.notes ?? []).join('\n');
			assumptions = (look.assumptions ?? []).join('\n');
			description = look.description ?? '';
			appearanceStatus = appearance.researchStatus;
			verification = look.verificationStatus;
			statusEdited = false;
			overwrite = false;
			refDrafts = structuredClone({
				event: event.references,
				appearance: appearance.references,
				look: look.references
			});
			refPending = false;
			hadConfig = look.configuration !== null;
			const initial = look.configuration ?? createDefaultConfiguration(templates['classic-3']);
			baselineConfig = JSON.stringify(initial);
			baselineFields = JSON.stringify({
				eventNotes,
				appearanceNotes,
				lookNotes,
				assumptions,
				description,
				appearanceStatus,
				verification,
				statusEdited,
				references: refDrafts
			});
			originalRevision = research.snapshot.revisions[event.id];
			const targetKey = [target.eventId, target.appearanceId, target.lookId].join('/');
			if (targetKey !== loadedTarget) {
				notice = '';
				exportJson = '';
				exportedSignature = '';
			}
			loadedTarget = targetKey;
			error = '';
			loaded = key;
			onLoad(structuredClone(initial));
		});
	});
	let previousConfiguration = '';
	$effect(() => {
		const current = JSON.stringify(configuration);
		if (current !== previousConfiguration) {
			previousConfiguration = current;
			if (current !== baselineConfig) {
				verification = 'unverified';
				statusEdited = false;
			}
		}
	});
	$effect(() => {
		const value = dirty;
		untrack(() => onDirtyChange(value));
	});
	$effect(() => {
		if (!exportJson) {
			downloadUrl = '';
			return;
		}
		const url = URL.createObjectURL(new Blob([exportJson], { type: 'application/json' }));
		downloadUrl = url;
		return () => URL.revokeObjectURL(url);
	});
	async function save() {
		if (!selected || pending || refPending || (hadConfig && configChanged && !overwrite)) return;
		notice = '';
		try {
			const { event, appearance, look } = selected;
			const edit: ResearchEdit = {
				action: 'save-look',
				appearanceId: appearance.id,
				lookId: look.id,
				configuration,
				overwrite
			};
			if (eventNotes !== (event.notes ?? []).join('\n')) edit.eventNotes = lines(eventNotes);
			if (appearanceNotes !== (appearance.notes ?? []).join('\n'))
				edit.appearanceNotes = lines(appearanceNotes);
			if (lookNotes !== (look.notes ?? []).join('\n')) edit.lookNotes = lines(lookNotes);
			if (assumptions !== (look.assumptions ?? []).join('\n'))
				edit.assumptions = lines(assumptions);
			if (description !== (look.description ?? '')) edit.description = description;
			if (appearanceStatus !== appearance.researchStatus) edit.researchStatus = appearanceStatus;
			if (statusEdited) edit.verificationStatus = verification;
			if (
				JSON.stringify(refDrafts) !==
				JSON.stringify({
					event: event.references,
					appearance: appearance.references,
					look: look.references
				})
			)
				edit.references = $state.snapshot(refDrafts);
			if (research.snapshot.writable) {
				pending = 'save';
				onRequestPending(true);
				await research.save(event.id, edit, originalRevision);
				notice = 'Saved to collection. The local event JSON file has been updated.';
			} else {
				const updated = applyResearchEdit(event, edit, Object.values(templates));
				exportJson = eventExport(updated, Object.values(templates));
				preparedSignature = signature;
				notice =
					'Validated event JSON prepared. Nothing has been written to the repository. Download or copy it, then merge it into the local record after review.';
			}
		} catch (reason) {
			notice = reason instanceof Error ? reason.message : 'Could not save this look.';
		} finally {
			if (pending === 'save') {
				pending = null;
				onRequestPending(false);
			}
		}
	}
	async function copyExport() {
		const copiedSignature = preparedSignature;
		try {
			await navigator.clipboard.writeText(exportJson);
			exportedSignature = copiedSignature;
			notice = 'Event JSON copied. Repository files are unchanged.';
		} catch {
			notice =
				'Clipboard is unavailable. Select and copy the event JSON below; repository files are unchanged.';
		}
	}
	async function reload() {
		if (pending) return;
		if (dirty && !confirm('Discard this draft and reload the current collection?')) return;
		pending = 'reload';
		onRequestPending(true);
		notice = '';
		try {
			await research.refresh();
			loaded = '';
		} catch (reason) {
			notice = reason instanceof Error ? reason.message : 'Reload failed.';
		} finally {
			pending = null;
			onRequestPending(false);
		}
	}
</script>

<aside class="research-panel" aria-label="Historical research workspace">
	{#if localResearchClient && !research.snapshot.writable && !research.error}
		<p role="status">Connecting to local research data…</p>
	{:else if error}<p role="alert">{error}</p>
		<a href={resolve('/collection')}>Return to collection</a>
	{:else if selected}
		{#if research.error}<p role="alert">
				{research.error} Local saving is unavailable; export a reviewed JSON file instead.
			</p>{/if}
		<a
			href={resolve(
				`/collection?event=${target.eventId}&appearance=${target.appearanceId}&archiveLook=${target.lookId}`
			)}
		>
			← Event workspace
		</a>
		<p class="eyebrow" style="margin-top:1rem">
			{selected.event.date} · {selected.event.promotion}
		</p>
		<h2>{selected.event.name}</h2>
		<p class="muted">
			{selected.appearance.description}<br />Look: {selected.look.description ?? selected.look.id}
		</p>
		<span class="badge">
			{research.snapshot.writable ? 'Local saving enabled' : 'Export only'}
		</span>{#if dirty}<span class="badge">Unsaved changes</span>{/if}
		{#if !hadConfig}<p class="notice">
				Starting from studio defaults. These colors are not historical observations; saving creates
				an unverified reconstruction.
			</p>{/if}
		{#if research.snapshot.redacted}<p class="muted">
				This static snapshot omits private research notes and local image references. Merge exported
				JSON into the local event after review so omitted private metadata is retained.
			</p>{/if}
		<p class="notice" role="status">
			{pending === 'save'
				? 'Saving to collection…'
				: pending === 'reload'
					? 'Reloading event data…'
					: notice}
		</p>
		<form
			inert={pending !== null}
			onsubmit={(event) => {
				event.preventDefault();
				void save();
			}}
		>
			{#if hadConfig && configChanged}<label class="checks">
					<input type="checkbox" bind:checked={overwrite} />Replace the existing reconstruction for
					this look
				</label>{/if}
			<button
				class="primary"
				type="submit"
				disabled={pending !== null || refPending || (hadConfig && configChanged && !overwrite)}
			>
				{research.snapshot.writable ? 'Save to collection' : 'Prepare event JSON'}
			</button>
			{#if refPending}<p class="muted">Apply the reference metadata draft before saving.</p>{/if}
			<ReferenceViewer
				entries={scopedReferences(selected.event, selected.appearance, selected.look)}
				images={research.snapshot.images}
			/>
			<div class="field-stack">
				<label>Look description<input bind:value={description} /></label><label>
					Appearance research status<select bind:value={appearanceStatus}>
						{#each researchStatuses as status (status)}<option>{status}</option>{/each}
					</select>
				</label>
				<label>
					Look verification<select bind:value={verification} onchange={() => (statusEdited = true)}>
						{#each verificationStatuses as status (status)}<option>{status}</option>{/each}
					</select>
				</label>
				<p class="muted">
					Verification is an explicit research decision. Changing the configuration resets its
					proposed status to unverified.
				</p>
				<label>Event research notes<textarea bind:value={eventNotes}></textarea></label><label>
					Appearance research notes<textarea bind:value={appearanceNotes}></textarea>
				</label><label>
					Look research notes<textarea bind:value={lookNotes}></textarea>
				</label><label>
					Assumptions and estimates (one per line)<textarea bind:value={assumptions}></textarea>
				</label>
			</div>
			<ReferenceEditor
				references={refDrafts}
				local={research.snapshot.writable}
				onApply={(scope: 'event' | 'appearance' | 'look', value: ResearchReference[]) =>
					(refDrafts = { ...refDrafts, [scope]: value })}
				onPending={(value: boolean) => (refPending = value)}
			/>
		</form>
		{#if exportJson && preparedSignature === signature}<p>
				<!-- eslint-disable svelte/no-navigation-without-resolve -- This is a browser-created Blob download, not an application route. -->
				<a
					href={downloadUrl}
					download={`${target.eventId}.json`}
					onclick={() => (exportedSignature = preparedSignature)}
				>
					Download updated event JSON
				</a>
				<!-- eslint-enable svelte/no-navigation-without-resolve -->
			</p>
			<button type="button" onclick={() => void copyExport()}>
				Copy complete event JSON
			</button><label>
				Exported event JSON<textarea
					class="export-json"
					readonly
					value={exportJson}
					onfocus={(event) => event.currentTarget.select()}></textarea>
			</label>{/if}
		{#if research.snapshot.writable}<p>
				<button type="button" disabled={pending !== null} onclick={() => void reload()}>
					Reload current event data
				</button>
			</p>{/if}
		<details>
			<summary>Recorded historical observations</summary>
			<pre class="observations">{JSON.stringify(selected.look.observations, null, 2)}</pre>
		</details>
	{/if}
</aside>
