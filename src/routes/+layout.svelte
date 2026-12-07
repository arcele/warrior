<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { provideResearch } from '#lib/research/context.svelte.js';
	import { researchEnabled, localResearchClient } from '#lib/research/mode.js';
	import ResearchNav from '#lib/research/components/ResearchNav.svelte';
	import '#lib/global.css';
	import '#lib/research/research.css';
	import { asset } from '$app/paths';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
	const research = provideResearch(untrack(() => data.archive));
	onMount(() => {
		if (researchEnabled && localResearchClient)
			void research.refresh().catch((error: unknown) => {
				research.error = error instanceof Error ? error.message : 'Could not load local archive.';
			});
	});
</script>

<svelte:head>
	<link rel="icon" href={asset('favicon.ico')} sizes="16x16 32x32 48x48" type="image/x-icon" />
	<link rel="icon" href={asset('favicon.svg')} sizes="any" type="image/svg+xml" />
</svelte:head>

{#if researchEnabled}<ResearchNav />{/if}
{@render children()}
