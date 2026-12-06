<script lang="ts">
	import type { HexColor } from '../core/models';

	const headingId = $props.id();
	let {
		label,
		colors,
		selectedIndex,
		onSelect,
		onAdd,
		onRemove,
		onEdit
	}: {
		label: string;
		colors: readonly HexColor[];
		selectedIndex: number | undefined;
		onSelect: (index: number) => void;
		onAdd: () => void;
		onRemove: (index: number) => void;
		onEdit: () => void;
	} = $props();

	let addButton: HTMLButtonElement;

	function removeColor(index: number) {
		if (colors.length === 1) addButton.focus();
		onRemove(index);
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
				aria-pressed={index === selectedIndex}
				title={color}
				onclick={() => onSelect(index)}
			>
				<span aria-hidden="true">{index === selectedIndex ? '✓' : ''}</span>
			</button>
		{/each}
		<div class="actions">
			<button
				type="button"
				bind:this={addButton}
				aria-label={`Add color to ${label}`}
				onclick={onAdd}
			>
				+ Add color
			</button>
			{#if selectedIndex !== undefined}
				<button
					type="button"
					aria-label={`Remove ${label} color ${selectedIndex + 1}`}
					onclick={() => selectedIndex !== undefined && removeColor(selectedIndex)}
				>
					Remove
				</button>
				<button
					type="button"
					class="edit"
					aria-label={`Edit color ${selectedIndex + 1} for ${label}`}
					onclick={onEdit}
				>
					Edit color
				</button>
			{/if}
		</div>
	</div>
</div>

<style>
	.category {
		display: grid;
		gap: 0.375rem;
		padding-bottom: 0.625rem;
		border-bottom: 1px solid var(--line);
	}

	h3 {
		margin: 0;
		font-size: 1rem;
	}

	.swatches,
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
	}

	button {
		min-height: var(--target-size);
		padding-inline: 0.625rem;
		border: 1px solid var(--line);
		border-radius: var(--control-radius);
		background: var(--surface);
		color: inherit;
		font: inherit;
		font-size: 0.875rem;
		cursor: pointer;
	}

	button:hover {
		background: var(--surface-hover);
	}

	.swatch {
		display: grid;
		place-items: center;
		width: var(--target-size);
		padding: 0;
	}

	.swatch span {
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border: 1px solid var(--swatch-line);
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
	@media (min-width: 57rem) {
		.category {
			grid-template-columns: 6rem minmax(0, 1fr);
			align-items: start;
		}

		h3 {
			padding-top: 0.625rem;
		}

		.edit {
			display: none;
		}
	}
</style>
