<script lang="ts">
	import type { PaintColors, PaintOutline, PaintTemplate } from '../core/models';

	const clipId = $props.id();
	// The paint covers the inner half of the stroke. These are the visible widths.
	const outlineThicknesses = [0, 1.5, 3, 5, 7, 9];
	let {
		template,
		colors,
		outline
	}: { template: PaintTemplate; colors: PaintColors; outline?: PaintOutline } = $props();

	let outlinePaths = $derived(
		template.paths.filter(({ regionId }) => regionId === template.outlineRegionId)
	);
	let outlineThickness = $derived(outlineThicknesses[outline?.size ?? 0] ?? 0);
</script>

<svg xmlns="http://www.w3.org/2000/svg" viewBox={template.viewBox} role="img">
	<title>{template.label} face paint</title>
	{#if template.paintClip}
		<defs>
			<clipPath id={clipId}>
				<path d={template.paintClip} clip-rule="evenodd" />
			</clipPath>
		</defs>
	{/if}
	<g clip-path={template.paintClip ? `url(#${clipId})` : undefined}>
		{#if outline && outlineThickness > 0}
			{#each outlinePaths as path (path)}
				<path
					d={path.d}
					fill="none"
					stroke={outline.color}
					stroke-width={2 * outlineThickness}
					stroke-linejoin="round"
				/>
			{/each}
		{/if}
		{#each template.paths as path (path)}
			<path d={path.d} fill={colors[path.regionId]} fill-rule={path.fillRule} />
		{/each}
	</g>
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
