<script lang="ts">
	import type { ScopedReference } from '../collection';
	import { referenceKind } from '../collection';
	let { entries, images }: { entries: ScopedReference[]; images: Record<string, string> } =
		$props();
	let selected = $state('');
	let available = $derived(entries.filter((entry) => !!images[entry.key]));
	let active = $derived(available.find((entry) => entry.key === selected) ?? available[0]);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- These links open validated external sources or loopback image resources, not SvelteKit routes. -->
<section class="reference-viewer" aria-label="Research references">
	<h3>Reference material</h3>
	{#if active}
		<div class="reference-switcher">
			{#each available as entry (entry.key)}<button
					type="button"
					aria-pressed={active.key === entry.key}
					onclick={() => (selected = entry.key)}
				>
					{entry.reference.title}
				</button>{/each}
		</div>
		<figure>
			<a
				href={images[active.key]}
				target="_blank"
				rel="noreferrer"
				title="Open a larger reference view"
			>
				<img class="reference-image" src={images[active.key]} alt={active.reference.title} />
			</a>
			<figcaption>
				{active.reference.credit ?? 'Attribution not recorded'} ·
				<a href={images[active.key]} target="_blank" rel="noreferrer">Larger view ↗</a>
			</figcaption>
		</figure>
	{:else}<p class="muted">
			No available local reference image for this selection. External sources below are links, not
			embedded photographs.
		</p>{/if}
	<details open={!active}>
		<summary>Source details ({entries.length})</summary>
		<ul class="reference-list">
			{#each entries as entry (entry.key)}
				{@const ref = entry.reference}{@const link = ref.url ?? ref.directImageUrl}
				<li>
					{#if link}<a href={link} target="_blank" rel="noreferrer">{ref.title} ↗</a>{:else}<strong>
							{ref.title}
						</strong>{/if}
					<p>
						{referenceKind(ref, !!images[entry.key]).replaceAll('-', ' ')} · {entry.scope} · {ref.verificationStatus}
						· {ref.scope}
					</p>
					{#if ref.videoTimestamp}<p>Video timestamp: {ref.videoTimestamp}</p>{/if}{#if ref.page}<p>
							Page: {ref.page}
						</p>{/if}{#if ref.credit}<p>Credit: {ref.credit}</p>{/if}
					{#if ref.localImagePath && !images[entry.key]}<p>
							Local image is missing, too large, or unsupported. It is not counted as available.
						</p>{/if}
					{#each ref.notes ?? [] as note, index (index)}<p>{note}</p>{/each}
				</li>
			{:else}<li>No references recorded for this selection.</li>{/each}
		</ul>
	</details>
</section>
