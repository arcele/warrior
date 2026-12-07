<script lang="ts">
	import { isHexColor } from '../core/configuration';
	import type { HexColor } from '../core/models';
	import { isTransparentPaint, palette } from '../core/palette';

	const hexHelpId = $props.id();
	let {
		label,
		color,
		maskColors = false,
		onChange
	}: {
		label: string;
		color: HexColor;
		maskColors?: boolean;
		onChange: (color: HexColor) => void;
	} = $props();

	let draft = $state<string | null>(null);
	const normalizeHex = (value: string) => '#' + value.trim().replace(/^#/, '');
	let invalid = $derived(draft !== null && !isHexColor(normalizeHex(draft)));

	function updateColor(value: HexColor) {
		draft = null;
		onChange(value);
	}

	function editHex(value: string) {
		draft = value;
		const normalized = normalizeHex(value);
		if (isHexColor(normalized)) onChange(normalized);
	}
</script>

<fieldset>
	<legend>Editing {label}</legend>
	<div class="choices">
		<div class="palette">
			{#each Object.values(palette) as choice (choice.color)}
				{@const transparent = maskColors && isTransparentPaint(choice.color)}
				{@const name = transparent ? 'Transparent' : choice.label}
				<button
					type="button"
					class:transparent
					style:--swatch={choice.color}
					aria-label={`${label} ${name}`}
					aria-pressed={color === choice.color}
					title={name}
					onclick={() => updateColor(choice.color)}
				>
					<span aria-hidden="true">{transparent ? '×' : color === choice.color ? '✓' : ''}</span>
				</button>
			{/each}
		</div>
		<div class="custom">
			<label class="picker">
				<span class="sr-only">Custom color for {label}</span>
				<input
					type="color"
					value={color}
					oninput={(event) => updateColor(event.currentTarget.value)}
				/>
			</label>
			<label class="hex">
				Hex <span class="sr-only">color for {label}</span>
				<input
					type="text"
					value={draft ?? color}
					autocomplete="off"
					spellcheck={false}
					aria-invalid={invalid}
					aria-describedby={invalid ? hexHelpId : undefined}
					oninput={(event) => editHex(event.currentTarget.value)}
					onblur={() => (draft = null)}
				/>
			</label>
		</div>
	</div>
	{#if invalid}
		<p id={hexHelpId}>Enter six hexadecimal digits, with or without #.</p>
	{/if}
</fieldset>

<style>
	fieldset {
		min-inline-size: 0;
		padding: 0;
		margin: 0;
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
		gap: 0.25rem 0.5rem;
	}

	.palette {
		display: grid;
		grid-template-columns: repeat(6, max-content);
	}

	button {
		display: grid;
		place-items: center;
		width: var(--target-size);
		height: var(--target-size);
		border: 0;
		border-radius: var(--control-radius);
		background: transparent;
		color: #fff;
		cursor: pointer;
	}

	button span {
		display: grid;
		place-items: center;
		width: 1.85rem;
		height: 1.85rem;
		border: 1px solid var(--swatch-line);
		border-radius: 50%;
		background: var(--swatch);
		font-weight: 800;
		text-shadow:
			0 1px 2px #000,
			0 0 4px #000;
	}

	button.transparent span {
		background: transparent;
		color: #ff696e;
		font-size: 1.375rem;
		text-shadow: none;
	}

	button[aria-pressed='true'] span {
		outline: 2px solid #fff;
		outline-offset: 2px;
	}

	.custom,
	.hex {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.hex,
	p {
		color: var(--muted);
		font-size: 0.875rem;
	}

	input {
		height: var(--target-size);
		padding: 0.25rem;
		border: 1px solid var(--line);
		border-radius: var(--control-radius);
		background: var(--surface);
		color: var(--ink);
	}

	input[type='color'] {
		width: var(--target-size);
		cursor: pointer;
	}

	input[type='text'] {
		width: 5.25rem;
		padding-inline: 0.5rem;
		font:
			1rem ui-monospace,
			monospace;
	}

	input[aria-invalid='true'] {
		border-color: #f29b99;
	}

	p {
		margin: 0.25rem 0 0;
	}
	@media (max-width: 30rem) {
		.palette {
			width: 100%;
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}

		button {
			width: 100%;
		}
	}
	@media (max-width: 18.5rem) {
		.palette {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
