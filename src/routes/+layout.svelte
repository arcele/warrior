<script lang="ts">
	import { asset } from '$app/paths';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={asset('favicon.ico')} sizes="16x16 32x32 48x48" type="image/x-icon" />
	<link rel="icon" href={asset('favicon.svg')} sizes="any" type="image/svg+xml" />
</svelte:head>

{@render children()}
