<script lang="ts">
	import { attireCategories, type AttireCategory } from '../core/attire';
	import {
		defaultOutline,
		maxOutlineSize,
		setAttireColors,
		setPaintColor,
		setPaintOutline
	} from '../core/configuration';
	import { isTransparentPaint } from '../core/palette';
	import type { HexColor, PaintTemplate, StudioConfiguration } from '../core/models';
	import AttireColorControl from './AttireColorControl.svelte';
	import { resolveAttireSelection, type AttireSelection } from './attire-selection';
	import ColorControl from './ColorControl.svelte';

	const uid = $props.id();
	const tabs = ['Face paint', 'Ring attire'] as const;
	let {
		template,
		configuration,
		onChange
	}: {
		template: PaintTemplate;
		configuration: StudioConfiguration;
		onChange: (configuration: StudioConfiguration) => void;
	} = $props();

	let activeTab = $state(0);
	let tabButtons = $state<HTMLButtonElement[]>([]);
	let attireEditor = $state<HTMLDivElement>();
	let selectedRegionId = $state<string | null>();
	let editingOutline = $derived(selectedRegionId === null && !!template.outlineRegionId);
	let outline = $derived(configuration.outline ?? { ...defaultOutline, size: 0 });
	let selectedSwatch = $state<AttireSelection>();
	let region = $derived(
		template.regions.find(({ id }) => id === selectedRegionId) ?? template.regions[0]
	);
	let swatch = $derived(resolveAttireSelection(configuration.attire, selectedSwatch));
	let swatchCategory = $derived(attireCategories.find(({ id }) => id === swatch?.category));

	function moveTab(event: KeyboardEvent, index: number) {
		switch (event.key) {
			case 'ArrowLeft':
				activeTab = (index + tabs.length - 1) % tabs.length;
				break;
			case 'ArrowRight':
				activeTab = (index + 1) % tabs.length;
				break;
			case 'Home':
				activeTab = 0;
				break;
			case 'End':
				activeTab = tabs.length - 1;
				break;
			default:
				return;
		}
		event.preventDefault();
		tabButtons[activeTab].focus();
	}

	function updateAttire(category: AttireCategory, colors: readonly HexColor[]) {
		onChange(setAttireColors(configuration, template, category, colors));
	}

	function addSwatch(category: AttireCategory, defaultColor: HexColor) {
		const colors = configuration.attire[category];
		const source = swatch?.category === category ? swatch.index : 0;
		selectedSwatch = { category, index: colors.length };
		updateAttire(category, [...colors, colors[source] ?? defaultColor]);
	}

	function removeSwatch(category: AttireCategory, index: number) {
		const remaining = configuration.attire[category].filter((_, i) => i !== index);
		selectedSwatch = { category, index };
		updateAttire(category, remaining);
	}

	function editSwatch(color: HexColor) {
		if (!swatch) return;
		const { category, index } = swatch;
		updateAttire(
			category,
			configuration.attire[category].map((current, i) => (i === index ? color : current))
		);
	}
</script>

<div class="controls">
	<div class="tabs" role="tablist" aria-label="Studio colors">
		{#each tabs as tab, index (tab)}
			<button
				type="button"
				role="tab"
				id={`${uid}-tab-${index}`}
				aria-controls={`${uid}-panel-${index}`}
				aria-selected={activeTab === index}
				tabindex={activeTab === index ? 0 : -1}
				bind:this={tabButtons[index]}
				onclick={() => (activeTab = index)}
				onkeydown={(event) => moveTab(event, index)}
			>
				{tab}
			</button>
		{/each}
	</div>

	<div
		role="tabpanel"
		id={`${uid}-panel-0`}
		aria-labelledby={`${uid}-tab-0`}
		hidden={activeTab !== 0}
	>
		{#if activeTab === 0}
			<div class="panel-content">
				<div class="regions" role="group" aria-label="Paint regions">
					{#each template.regions as entry (entry.id)}
						{@const transparent = isTransparentPaint(configuration.paint[entry.id])}
						<button
							type="button"
							class="region"
							aria-pressed={!editingOutline && region?.id === entry.id}
							onclick={() => (selectedRegionId = entry.id)}
						>
							<span
								class="chip"
								class:transparent
								style:--swatch={configuration.paint[entry.id]}
								aria-hidden="true"
							>
								{transparent ? '×' : !editingOutline && region?.id === entry.id ? '✓' : ''}
							</span>
							{entry.label}
						</button>
					{/each}
					{#if template.outlineRegionId}
						{@const transparent = isTransparentPaint(outline.color)}
						<button
							type="button"
							class="region"
							aria-pressed={editingOutline}
							onclick={() => (selectedRegionId = null)}
						>
							<span
								class="chip"
								class:transparent
								style:--swatch={outline.color}
								aria-hidden="true"
							>
								{transparent ? '×' : editingOutline ? '✓' : ''}
							</span>
							Outline
						</button>
					{/if}
				</div>

				{#if editingOutline}
					<ColorControl
						label="Outline"
						maskColors
						color={outline.color}
						onChange={(color: HexColor) =>
							onChange(setPaintOutline(configuration, template, { ...outline, color }))}
					/>
					<label class="outline-size">
						<span>Outline size</span>
						<input
							type="range"
							min="0"
							max={maxOutlineSize}
							step="1"
							value={outline.size}
							oninput={(event) =>
								onChange(
									setPaintOutline(configuration, template, {
										...outline,
										size: event.currentTarget.valueAsNumber
									})
								)}
						/>
						<span aria-hidden="true">{outline.size}</span>
					</label>
				{:else if region}
					{@const id = region.id}
					{#key id}
						<ColorControl
							label={region.label}
							maskColors
							color={configuration.paint[id]}
							onChange={(color: HexColor) =>
								onChange(setPaintColor(configuration, template, id, color))}
						/>
					{/key}
				{/if}
			</div>
		{/if}
	</div>

	<div
		role="tabpanel"
		id={`${uid}-panel-1`}
		aria-labelledby={`${uid}-tab-1`}
		hidden={activeTab !== 1}
	>
		{#if activeTab === 1}
			<div class="panel-content">
				<div class="attire">
					{#each attireCategories as category (category.id)}
						<AttireColorControl
							label={category.label}
							colors={configuration.attire[category.id]}
							selectedIndex={swatch?.category === category.id ? swatch.index : undefined}
							onSelect={(index: number) => (selectedSwatch = { category: category.id, index })}
							onAdd={() => addSwatch(category.id, category.defaultColor)}
							onRemove={(index: number) => removeSwatch(category.id, index)}
							onEdit={() => attireEditor?.querySelector('button')?.focus()}
						/>
					{/each}
				</div>

				{#if swatch && swatchCategory}
					<div bind:this={attireEditor}>
						{#key `${swatch.category}-${swatch.index}`}
							<ColorControl
								label={`${swatchCategory.label} color ${swatch.index + 1}`}
								color={configuration.attire[swatch.category][swatch.index]}
								onChange={editSwatch}
							/>
						{/key}
					</div>
				{:else}
					<p>Add a swatch to start editing attire colors.</p>
				{/if}
			</div>
		{/if}
	</div>
</div>

<style>
	.controls {
		min-width: 0;
	}

	.tabs {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.25rem;
		border-bottom: 1px solid var(--line);
	}

	button {
		min-height: var(--target-size);
		border: 1px solid var(--line);
		border-radius: var(--control-radius);
		background: var(--surface);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	button:hover {
		background: var(--surface-hover);
	}

	.tabs button {
		border-color: transparent;
		border-bottom: 3px solid transparent;
		border-radius: var(--control-radius) var(--control-radius) 0 0;
		background: transparent;
		color: var(--muted);
	}

	.tabs button:hover {
		background: var(--surface);
	}

	.tabs button[aria-selected='true'] {
		border-bottom-color: var(--ink);
		background: var(--surface);
		color: var(--ink);
		font-weight: 700;
	}

	.panel-content,
	.attire {
		display: grid;
		gap: 0.75rem;
	}

	.panel-content {
		padding-top: 0.875rem;
	}

	.regions {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.375rem;
	}

	.region {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0.5rem;
		text-align: left;
		font-size: 0.875rem;
		overflow-wrap: anywhere;
	}

	.region[aria-pressed='true'] {
		border-color: var(--ink);
		font-weight: 700;
	}

	.chip {
		display: grid;
		flex: 0 0 1.5rem;
		place-items: center;
		height: 1.5rem;
		border: 1px solid var(--swatch-line);
		border-radius: 0.2rem;
		background: var(--swatch);
		color: #fff;
		text-shadow:
			0 1px 2px #000,
			0 0 4px #000;
	}

	.chip.transparent {
		background: transparent;
		color: #ff696e;
		font-size: 1.125rem;
		text-shadow: none;
	}

	.outline-size {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) 1.5ch;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.875rem;
	}

	.outline-size input {
		width: 100%;
		height: var(--target-size);
		margin: 0;
		accent-color: var(--ink);
	}

	p {
		margin: 0;
		color: var(--muted);
	}
</style>
