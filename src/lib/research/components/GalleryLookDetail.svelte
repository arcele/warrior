<script lang="ts">
	import { resolve } from '$app/paths';
	import PaintMask from '../../components/PaintMask.svelte';
	import { attireCategories } from '../../core/attire';
	import type { PaintTemplate } from '../../core/models';
	import type { SavedLook } from '../collection';
	import { formatEventDate } from '../format-date.js';

	let { saved, template, payload }: { saved: SavedLook; template: PaintTemplate; payload: string } =
		$props();
	let { event, appearance, look, configuration } = $derived(saved);
</script>

<section class="research-page gallery-detail" aria-labelledby="gallery-event-title">
	<a href={resolve('/gallery')}>Back to gallery</a>
	<div class="detail-grid">
		<div>
			<div class="gallery-mask">
				<PaintMask {template} colors={configuration.paint} outline={configuration.outline} />
			</div>
			<dl class="attire" aria-label="Ring attire">
				{#each attireCategories as { id, label } (id)}
					<div>
						<dt>{label}</dt>
						<dd>
							{#each configuration.attire[id] as color, index (index)}
								<span class="swatch" style:background={color} title={color}>
									<span class="sr-only">{color} </span>
								</span>
							{:else}
								None
							{/each}
						</dd>
					</div>
				{/each}
			</dl>
		</div>
		<div>
			<h1 id="gallery-event-title">{event.name}</h1>
			<p>
				<time datetime={event.date}>{formatEventDate(event.date)}</time> · {event.promotion} · {event.eventType ===
				'ppv'
					? 'PPV'
					: event.eventType.replaceAll('-', ' ')}
			</p>
			{#if event.venue || event.location}<p>
					{[event.venue, event.location].filter(Boolean).join(' · ')}
				</p>{/if}
			{#if event.broadcastDate && event.broadcastDate !== event.date}
				<p>
					Broadcast
					<time datetime={event.broadcastDate}>{formatEventDate(event.broadcastDate)}</time>
				</p>
			{/if}
			<h2>Appearance</h2>
			<p>{appearance.description}</p>
			<p class="muted">
				{appearance.type.replaceAll('-', ' ')}{appearance.broadcastStatus !== 'unknown'
					? ` · ${appearance.broadcastStatus}`
					: ''}
			</p>
			{#if appearance.opponents?.length}<p>Opponents: {appearance.opponents.join(', ')}</p>{/if}
			{#if appearance.participants?.length}<p>
					Participants: {appearance.participants.join(', ')}
				</p>{/if}
			{#if look.description}<p>{look.description}</p>{/if}
			<p>
				<span class="badge">Research: {appearance.researchStatus}</span>
				<span class="badge">Look verification: {look.verificationStatus}</span>
			</p>
			<a href={resolve(`/?look=${payload}`)}>Experiment with this look</a>
		</div>
	</div>
</section>

<style>
	.gallery-detail {
		padding-inline: 0;
	}
	.detail-grid {
		display: grid;
		grid-template-columns: minmax(0, 22rem) minmax(0, 1fr);
		gap: 1.5rem;
		margin-top: 1rem;
	}
	.attire {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
		font-size: 0.8rem;
	}
	.attire dd {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		margin: 0.25rem 0 0;
	}
	.swatch {
		width: 0.85rem;
		height: 0.85rem;
		border: 1px solid #81818b;
		border-radius: 0.15rem;
	}
	@media (max-width: 640px) {
		.detail-grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.gallery-mask {
			max-width: 20rem;
		}
	}
</style>
