<script lang="ts">
	import { isTransparentPaint } from '../core/palette';
	import type { PaintColors, PaintOutline, PaintTemplate } from '../core/models';

	const clipId = $props.id();
	const maskId = `${clipId}-paint`;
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
	let paintPaths = $derived(
		template.paths.map((path) => ({
			path,
			color: colors[path.regionId],
			transparent: isTransparentPaint(colors[path.regionId])
		}))
	);
	let hasCutouts = $derived(paintPaths.some(({ transparent }) => transparent));
	let [x, y, width, height] = $derived(
		template.viewBox
			.trim()
			.split(/[\s,]+/)
			.map(Number)
	);
</script>

<svg xmlns="http://www.w3.org/2000/svg" viewBox={template.viewBox} role="img">
	<title>{template.label} face paint</title>
	{#if template.paintClip || hasCutouts}
		<defs>
			{#if template.paintClip}
				<clipPath id={clipId}>
					<path d={template.paintClip} clip-rule="evenodd" />
				</clipPath>
			{/if}
			{#if hasCutouts}
				<!-- Later solid paths restore coverage over earlier cutouts. -->
				<mask id={maskId} maskUnits="userSpaceOnUse" {x} {y} {width} {height}>
					<rect {x} {y} {width} {height} fill="white" />
					{#each paintPaths as { path, transparent } (path)}
						<path d={path.d} fill={transparent ? 'black' : 'white'} fill-rule={path.fillRule} />
					{/each}
				</mask>
			{/if}
		</defs>
	{/if}
	<g
		clip-path={template.paintClip ? `url(#${clipId})` : undefined}
		mask={hasCutouts ? `url(#${maskId})` : undefined}
	>
		{#if outline && outlineThickness > 0 && !isTransparentPaint(outline.color)}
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
		{#each paintPaths as { path, color, transparent } (path)}
			{#if !transparent}
				<path d={path.d} fill={color} fill-rule={path.fillRule} />
			{/if}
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
