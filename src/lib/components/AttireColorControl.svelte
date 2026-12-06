<script lang="ts">
	import type { HexColor } from '../core/models';
	import ColorControl from './ColorControl.svelte';

	const headingId = $props.id();
	let {
		label,
		defaultColor,
		colors,
		onChange
	}: {
		label: string;
		defaultColor: HexColor;
		colors: readonly HexColor[];
		onChange: (colors: readonly HexColor[]) => void;
	} = $props();

	let selected = $state(0);
	let activeIndex = $derived(Math.min(selected, colors.length - 1));
	let addButton: HTMLButtonElement;

	function addColor() {
		const next = [...colors, colors[activeIndex] ?? defaultColor];
		selected = next.length - 1;
		onChange(next);
	}

	function removeColor() {
		const next = colors.filter((_, index) => index !== activeIndex);
		selected = Math.max(0, Math.min(activeIndex, next.length - 1));
		if (next.length === 0) addButton.focus();
		onChange(next);
	}
</script>

<div class="category" role="group" aria-labelledby={headingId}>
	<h3 id={headingId}>{label}</h3>
	<div class="swatches">
		{#each colors as color, index (index)}
			<button
				type="button"
				class="swatch"
				style:--swatch={color}
				aria-label={`${label} color ${index + 1}, ${color}`}
				aria-pressed={index === activeIndex}
				title={color}
				onclick={() => (selected = index)}
			>
				<span aria-hidden="true">{index === activeIndex ? '✓' : ''}</span>
			</button>
		{/each}
		<button
			type="button"
			bind:this={addButton}
			aria-label={`Add color to ${label}`}
			onclick={addColor}
		>
			+ Add color
		</button>
		{#if activeIndex >= 0}
			<button
				type="button"
				aria-label={`Remove ${label} color ${activeIndex + 1}`}
				onclick={removeColor}
			>
				Remove
			</button>
		{/if}
	</div>
	{#if activeIndex >= 0}
		<ColorControl
			label={`${label} color ${activeIndex + 1}`}
			color={colors[activeIndex]}
			showLabel={false}
			onChange={(color: HexColor) =>
				onChange(colors.map((entry, index) => (index === activeIndex ? color : entry)))}
		/>
	{/if}
</div>

<style>
	.category {
		display: grid;
		gap: 0.5rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid var(--line);
	}

	h3 {
		margin: 0;
		font-size: 1rem;
	}

	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
	}

	button {
		min-height: 2.75rem;
		padding-inline: 0.625rem;
		border: 1px solid var(--line);
		border-radius: 0.25rem;
		background: #24232a;
		color: inherit;
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
	}

	button:hover {
		background: #35333e;
	}

	.swatch {
		display: grid;
		place-items: center;
		width: 2.75rem;
		padding: 0;
	}

	.swatch span {
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border: 1px solid #81818b;
		border-radius: 0.2rem;
		background: var(--swatch);
		color: #fff;
		font-weight: 800;
		text-shadow:
			0 1px 2px #000,
			0 0 4px #000;
	}

	.swatch[aria-pressed='true'] {
		border-color: var(--ink);
	}
</style>
