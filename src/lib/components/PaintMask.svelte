<script lang="ts">
	import type { PaintColors, PaintTemplate } from '../core/models';

	const clipId = $props.id();
	let { template, colors }: { template: PaintTemplate; colors: PaintColors } = $props();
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
