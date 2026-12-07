<script lang="ts">
	import {
		referenceTypes,
		verificationStatuses,
		type ResearchReference
	} from '../../archive/models';
	let {
		references,
		local,
		onApply,
		onPending
	}: {
		references: {
			event: ResearchReference[];
			appearance: ResearchReference[];
			look: ResearchReference[];
		};
		local: boolean;
		onApply: (scope: 'event' | 'appearance' | 'look', value: ResearchReference[]) => void;
		onPending: (pending: boolean) => void;
	} = $props();
	let scope = $state<'event' | 'appearance' | 'look'>('look');
	let selected = $state('');
	let pending = $state(false);
	let id = $state('');
	let title = $state('');
	let type = $state<ResearchReference['type']>('webpage');
	let url = $state('');
	let directImageUrl = $state('');
	let localImagePath = $state('');
	let timestamp = $state('');
	let page = $state('');
	let credit = $state('');
	let notes = $state('');
	let accessed = $state('');
	let verification = $state<ResearchReference['verificationStatus']>('unverified');
	let visual = $state<'image-source' | 'visual-lead' | 'documentary'>('visual-lead');
	let referenceScope = $state<ResearchReference['scope']>('appearance-details');
	let message = $state('');
	function load(next: string) {
		selected = next;
		const ref = references[scope].find((ref) => ref.id === next);
		id = ref?.id ?? '';
		title = ref?.title ?? '';
		type = ref?.type ?? 'webpage';
		url = ref?.url ?? '';
		directImageUrl = ref?.directImageUrl ?? '';
		localImagePath = ref?.localImagePath ?? '';
		timestamp = ref?.videoTimestamp ?? '';
		page = ref?.page ?? '';
		credit = ref?.credit ?? '';
		notes = ref?.notes?.join('\n') ?? '';
		accessed = ref?.accessedOn ?? '';
		verification = ref?.verificationStatus ?? 'unverified';
		visual = ref?.visualKind ?? 'documentary';
		referenceScope = ref?.scope ?? 'appearance-details';
		pending = false;
		onPending(false);
		message = '';
	}
	function markPending() {
		pending = true;
		onPending(true);
	}
	function apply() {
		if (!id.trim() || !title.trim()) {
			message = 'A stable reference ID and title are required.';
			return;
		}
		if (!selected && references[scope].some((ref) => ref.id === id)) {
			message = 'That reference ID already exists in this scope.';
			return;
		}
		const ref: ResearchReference = {
			id: id.trim(),
			title: title.trim(),
			type,
			scope: referenceScope,
			visualKind: visual,
			verificationStatus: verification
		};
		for (const [key, value] of Object.entries({
			url,
			directImageUrl,
			localImagePath,
			videoTimestamp: timestamp,
			page,
			credit,
			accessedOn: accessed
		}))
			if (value.trim()) Object.assign(ref, { [key]: value.trim() });
		if (notes.trim()) ref.notes = notes.split('\n').filter((line) => line.trim());
		const next = selected
			? references[scope].map((item) => (item.id === selected ? ref : item))
			: [...references[scope], ref];
		onApply(scope, next);
		selected = ref.id;
		pending = false;
		onPending(false);
		message = 'Reference metadata applied to the draft. Save or export the event to keep it.';
	}
</script>

<details class="reference-editor">
	<summary>Edit reference metadata</summary>
	<div
		class="reference-fields"
		oninput={(event) => {
			if (!(event.target as HTMLElement).hasAttribute('data-reference-selection')) markPending();
		}}
	>
		<label>
			Reference level<select
				data-reference-selection
				value={scope}
				onchange={(event) => {
					if (pending && !confirm('Discard unapplied reference edits?')) return;
					scope = event.currentTarget.value as typeof scope;
					load('');
				}}
			>
				<option value="look">Selected look</option><option value="appearance">
					Selected appearance
				</option><option value="event">Event</option>
			</select>
		</label>
		<label>
			Choose reference<select
				data-reference-selection
				value={selected}
				onchange={(event) => {
					if (pending && !confirm('Discard unapplied reference edits?')) return;
					load(event.currentTarget.value);
				}}
			>
				<option value="">New reference</option>{#each references[scope] as ref (ref.id)}<option
						value={ref.id}
					>
						{ref.title}
					</option>{/each}
			</select>
		</label>
		<label>
			Reference ID<input bind:value={id} readonly={!!selected} placeholder="front-facing-photo" />
		</label>
		<label>Reference title<input bind:value={title} /></label>
		<div class="two-fields">
			<label>
				Reference type<select bind:value={type}>
					{#each referenceTypes as kind (kind)}<option value={kind}>{kind}</option>{/each}
				</select>
			</label><label>
				Evidence scope<select bind:value={referenceScope}>
					<option value="appearance-details">Appearance details</option><option
						value="event-history"
					>
						Event history only
					</option>
				</select>
			</label>
		</div>
		<label>
			Visual availability<select bind:value={visual}>
				<option value="visual-lead">Video / webpage visual lead</option><option
					value="image-source"
				>
					External image source
				</option><option value="documentary">Documentary citation only</option>
			</select>
		</label>
		<label>Source URL<input type="url" bind:value={url} /></label><label>
			Direct image URL (link only)<input type="url" bind:value={directImageUrl} />
		</label>
		{#if local}<label>
				Private local image path<input
					bind:value={localImagePath}
					placeholder="data/archive/private/example.png"
				/>
			</label>
			<p class="muted">
				Place authorized PNG, JPEG, or WebP files under the private directory manually. Maximum 10
				MB. There are no uploads or external image fetches.
			</p>{/if}
		<div class="two-fields">
			<label>Video timestamp<input bind:value={timestamp} placeholder="01:23" /></label><label>
				Printed page<input bind:value={page} />
			</label>
		</div>
		<label>Attribution / credit<input bind:value={credit} /></label><label>
			Accessed on<input type="date" bind:value={accessed} />
		</label>
		<label>
			Reference verification<select bind:value={verification}>
				{#each verificationStatuses as status (status)}<option>{status}</option>{/each}
			</select>
		</label><label>Reference notes<textarea bind:value={notes}></textarea></label>
		<button type="button" onclick={apply}>Apply reference metadata</button>
		<p class="muted" role="status">{message}</p>
	</div>
</details>
