<script lang="ts">
	import PaintMask from '#lib/components/PaintMask.svelte';
	import StudioColorControls from '#lib/components/StudioColorControls.svelte';
	import { attireCategories } from '#lib/core/attire.js';
	import { createDefaultConfiguration, randomizeConfiguration } from '#lib/core/configuration.js';
	import type { StudioConfiguration } from '#lib/core/models.js';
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
		<div class="preview-column">
			<figure>
				<div class="preview">
					<PaintMask {template} colors={configuration.paint} />
				</div>
				<figcaption>{template.label}</figcaption>
			</figure>

			<dl class="attire-preview" aria-label="Current ring attire">
				{#each attireCategories as { id, label } (id)}
					<div>
						<dt>{label}</dt>
						<dd>
							{#each configuration.attire[id] as color, index (index)}
								<span class="attire-swatch" style:--swatch={color} title={color}>
									<span class="sr-only">{color} </span>
								</span>
							{:else}
								<span>None</span>
							{/each}
						</dd>
					</div>
				{/each}
			</dl>
		</div>

		<StudioColorControls
			{template}
			{configuration}
			onChange={(next: StudioConfiguration) => (configuration = next)}
		/>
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
		--surface: #24232a;
		--surface-hover: #35333e;
		--control-radius: 0.375rem;
		--target-size: 2.75rem;
		--swatch-line: #81818b;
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
		max-width: 57rem;
		padding: 1rem clamp(1rem, 3vw, 1.5rem) 1.25rem;
		margin-inline: auto;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: 0.75rem 1rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid var(--line);
	}

	h1 {
		margin: 0;
		font-size: 2.75rem;
		line-height: 0.95;
		letter-spacing: -0.045em;
		font-weight: 900;
		font-style: italic;
	}

	header p {
		margin: 0.25rem 0 0;
		color: var(--muted);
		font-size: 0.875rem;
	}

	.studio {
		display: grid;
		gap: clamp(1rem, 3vw, 1.5rem);
		align-items: start;
		margin-top: 1rem;
	}

	.preview-column {
		width: min(100%, clamp(14rem, min(72vw, 45svh), 22rem));
		margin-inline: auto;
	}

	figure {
		margin: 0;
	}

	.preview {
		padding: 0.5rem;
		border: 1px solid var(--line);
		border-radius: 0.5rem;
		background: #666570;
	}

	figcaption {
		margin-top: 0.375rem;
		color: var(--muted);
		font-size: 0.875rem;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	button {
		min-height: var(--target-size);
		padding-inline: 1rem;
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

	.attire-preview {
		display: none;
	}

	@media (min-width: 57rem) {
		.studio {
			grid-template-columns: minmax(0, clamp(20rem, calc(100svh - 23rem), 25rem)) minmax(0, 1fr);
		}

		.preview-column {
			width: 100%;
		}

		.attire-preview {
			display: grid;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 0.25rem 0.5rem;
			margin: 0.625rem 0 0;
			padding-top: 0.625rem;
			border-top: 1px solid var(--line);
			color: var(--muted);
			font-size: 0.75rem;
		}

		.attire-preview dd {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: 0.1875rem;
			min-height: 0.875rem;
			margin: 0.25rem 0 0;
		}

		.attire-swatch {
			width: 0.875rem;
			height: 0.875rem;
			border: 1px solid var(--swatch-line);
			border-radius: 0.125rem;
			background: var(--swatch);
		}
	}
</style>
