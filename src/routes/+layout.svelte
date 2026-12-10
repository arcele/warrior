<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { provideResearch } from '#lib/research/context.svelte.js';
	import { researchEnabled, localResearchClient } from '#lib/research/mode.js';
	import ResearchNav from '#lib/research/components/ResearchNav.svelte';
	import '#lib/global.css';
	import '#lib/research/research.css';
	import { asset } from '$app/paths';
	import { site } from '#lib/site.js';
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
	<link rel="apple-touch-icon" href={asset('apple-touch-icon.png')} sizes="180x180" />
</svelte:head>

<ResearchNav />
{@render children()}
<footer>
	{site.name} is an independent, unofficial fan project and is not affiliated with or endorsed by WWE
	or the Ultimate Warrior estate.
</footer>

<style>
	footer {
		max-width: 57rem;
		margin-inline: auto;
		padding: 0.5rem clamp(1rem, 3vw, 1.5rem) 1rem;
		color: var(--muted);
		font-size: 0.75rem;
	}
</style>
