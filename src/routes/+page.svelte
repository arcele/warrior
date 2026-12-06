<script lang="ts">
	import AttireColorControl from '#lib/components/AttireColorControl.svelte';
	import ColorControl from '#lib/components/ColorControl.svelte';
	import PaintMask from '#lib/components/PaintMask.svelte';
	import { attireCategories } from '#lib/core/attire.js';
	import {
		createDefaultConfiguration,
		randomizeConfiguration,
		setAttireColors,
		setPaintColor
	} from '#lib/core/configuration.js';
	import { templates } from '#lib/templates/index.js';

	const template = templates['classic-3'];
	let configuration = $state.raw(createDefaultConfiguration(template));
</script>

<svelte:head>
	<title>warrior · Face paint studio</title>
	<meta
		name="description"
		content="Customize Ultimate Warrior face paint and ring attire colors."
	/>
</svelte:head>

<main>
	<header>
		<div>
			<h1>warrior</h1>
			<p>Ultimate Warrior paint studio</p>
		</div>
		<div class="actions">
			<button
				type="button"
				onclick={() => (configuration = randomizeConfiguration(template, configuration))}
			>
				Randomize
			</button>
			<button type="button" onclick={() => (configuration = createDefaultConfiguration(template))}>
				Reset All
			</button>
		</div>
	</header>

	<div class="studio">
		<figure>
			<div class="preview">
				<PaintMask {template} colors={configuration.paint} />
			</div>
			<figcaption>{template.label}</figcaption>
		</figure>

		<div class="controls">
			<section aria-labelledby="colors">
				<h2 id="colors">Paint colors</h2>
				{#each template.regions as region (region.id)}
					<ColorControl
						label={region.label}
						color={configuration.paint[region.id]}
						onChange={(color: string) =>
							(configuration = setPaintColor(configuration, template, region.id, color))}
					/>
				{/each}
			</section>

			<section aria-labelledby="attire">
				<h2 id="attire">Ring attire</h2>
				{#each attireCategories as category (category.id)}
					<AttireColorControl
						label={category.label}
						defaultColor={category.defaultColor}
						colors={configuration.attire[category.id]}
						onChange={(colors: readonly string[]) =>
							(configuration = setAttireColors(configuration, template, category.id, colors))}
					/>
				{/each}
			</section>
		</div>
	</div>
</main>

<style>
	:global(*) {
		box-sizing: border-box;
	}

	:global(html) {
		color-scheme: dark;
	}

	:global(body) {
		--ink: #f1f0f4;
		--muted: #b9b8c5;
		--line: #45434e;
		margin: 0;
		background: #121216;
		color: var(--ink);
		font-family: system-ui, sans-serif;
	}

	:global(:focus-visible) {
		outline: 2px solid #d6fb94;
		outline-offset: 3px;
	}

	:global(.sr-only) {
		position: absolute;
		width: 1px;
		height: 1px;
		clip-path: inset(50%);
		overflow: hidden;
		white-space: nowrap;
	}

	main {
		max-width: 80rem;
		padding: clamp(1rem, 4vw, 3rem);
		margin-inline: auto;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: 1rem;
		padding-bottom: clamp(1rem, 3vw, 2rem);
		border-bottom: 1px solid var(--line);
	}

	h1 {
		margin: 0;
		font-size: clamp(2.75rem, 7vw, 5.5rem);
		line-height: 0.95;
		letter-spacing: -0.045em;
		font-weight: 900;
		font-style: italic;
	}

	header p {
		margin: 0.75rem 0 0;
		color: var(--muted);
	}

	.studio {
		display: grid;
		gap: clamp(1.5rem, 4vw, 3rem);
		align-items: start;
		margin-top: clamp(1rem, 4vw, 2rem);
	}

	figure {
		margin: 0;
	}

	.preview {
		padding: clamp(0.5rem, 3vw, 2rem);
		border: 1px solid var(--line);
		border-radius: 0.5rem;
		background: #2d2c34;
	}

	figcaption {
		margin-top: 0.625rem;
		color: var(--muted);
		font-size: 0.875rem;
	}

	section {
		display: grid;
		gap: 1rem;
	}

	.controls {
		display: grid;
		gap: 2rem;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	h2 {
		margin: 0;
		font-size: 1.25rem;
	}

	button {
		min-height: 2.75rem;
		padding-inline: 1rem;
		border: 1px solid var(--line);
		border-radius: 0.25rem;
		background: #24232a;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	button:hover {
		background: #35333e;
	}

	@media (min-width: 57rem) {
		.studio {
			grid-template-columns: minmax(0, 1fr) minmax(24rem, 0.65fr);
		}
	}
	@media (min-width: 57rem) and (min-height: 55rem) {
		figure {
			position: sticky;
			top: 1rem;
		}
	}
</style>
