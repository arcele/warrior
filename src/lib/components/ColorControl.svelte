<script lang="ts">
	import type { HexColor } from '../core/models';
	import { palette } from '../core/palette';

	let {
		label,
		color,
		showLabel = true,
		onChange
	}: {
		label: string;
		color: HexColor;
		showLabel?: boolean;
		onChange: (color: HexColor) => void;
	} = $props();
</script>

<fieldset class:embedded={!showLabel}>
	<legend class:sr-only={!showLabel}>{label}</legend>
	<div class="choices">
		<div class="palette">
			{#each Object.values(palette) as choice (choice.color)}
				<button
					type="button"
					style:--swatch={choice.color}
					aria-label={`${label} ${choice.label}`}
					aria-pressed={color === choice.color}
					title={choice.label}
					onclick={() => onChange(choice.color)}
				>
					<span aria-hidden="true">{color === choice.color ? '✓' : ''}</span>
				</button>
			{/each}
		</div>
		<label>
			<span>Custom <span class="sr-only">{label} color</span></span>
			<input type="color" value={color} oninput={(event) => onChange(event.currentTarget.value)} />
			<output>{color}</output>
		</label>
	</div>
</fieldset>

<style>
	fieldset {
		min-inline-size: 0;
		padding: 0 0 1rem;
		margin: 0;
		border: 0;
		border-bottom: 1px solid var(--line);
	}

	fieldset.embedded {
		padding: 0;
		border: 0;
	}

	legend {
		padding: 0;
		margin-bottom: 0.5rem;
		font-weight: 700;
	}

	.choices {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
	}

	.palette {
		display: grid;
		grid-template-columns: repeat(5, max-content);
	}

	button {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 0;
		border-radius: 0.25rem;
		background: transparent;
		color: #fff;
		cursor: pointer;
	}

	button span {
		display: grid;
		place-items: center;
		width: 1.85rem;
		height: 1.85rem;
		border: 1px solid #81818b;
		border-radius: 50%;
		background: var(--swatch);
		font-weight: 800;
		text-shadow:
			0 1px 2px #000,
			0 0 4px #000;
	}

	button[aria-pressed='true'] span {
		outline: 2px solid #fff;
		outline-offset: 2px;
	}

	label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--muted);
		font-size: 0.875rem;
	}

	input {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0.25rem;
		border: 1px solid var(--line);
		border-radius: 0.25rem;
		background: transparent;
		cursor: pointer;
	}

	output {
		font:
			0.8125rem ui-monospace,
			monospace;
	}
</style>
