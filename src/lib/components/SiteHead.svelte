<script lang="ts">
	import { site, sitePages } from '../site';
	import { researchEnabled } from '../research/mode';

	let { page }: { page: keyof typeof sitePages } = $props();
	let metadata = $derived(sitePages[page]);
	let canonical = $derived(new URL(metadata.path, site.origin).href);
	const deploymentOrigin = import.meta.env.VITE_DEPLOYMENT_ORIGIN;
	let noIndex = $derived(
		page === 'collection' ||
			researchEnabled ||
			import.meta.env.DEV ||
			deploymentOrigin !== site.origin
	);
	const image = new URL(site.social.image, deploymentOrigin || site.origin).href;
</script>

<svelte:head>
	<title>{metadata.title}</title>
	<meta name="description" content={metadata.description} />
	<link rel="canonical" href={canonical} />
	{#if noIndex}<meta name="robots" content="noindex, follow" />{/if}
	<meta property="og:site_name" content={site.name} />
	<meta property="og:title" content={metadata.title} />
	<meta property="og:description" content={metadata.description} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={image} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:alt" content={site.social.alt} />
	<meta property="og:image:width" content={String(site.social.width)} />
	<meta property="og:image:height" content={String(site.social.height)} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={metadata.title} />
	<meta name="twitter:description" content={metadata.description} />
	<meta name="twitter:image" content={image} />
	<meta name="twitter:image:alt" content={site.social.alt} />
</svelte:head>
