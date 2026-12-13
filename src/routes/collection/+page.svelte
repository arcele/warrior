<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import PaintMask from '#lib/components/PaintMask.svelte';
	import SiteHead from '#lib/components/SiteHead.svelte';
	import { templates } from '#lib/templates/index.js';
	import { researchEnabled } from '#lib/research/mode.js';
	import { useResearch } from '#lib/research/context.svelte.js';
	import {
		progress,
		filterEvents,
		looksOf,
		referenceAvailability,
		savedLooks
	} from '#lib/research/collection.js';
	import EventWorkspace from '#lib/research/components/EventWorkspace.svelte';
	const research = useResearch();
	const registry = Object.values(templates);
	let eventId = $derived(import.meta.env.SSR ? '' : (page.url.searchParams.get('event') ?? ''));
	let search = $state('');
	let status = $state('');
	let year = $state('');
	let promotion = $state('');
	let newest = $state(false);
	let events = $derived(research.snapshot.events);
	let selected = $derived(research.events.find((event) => event.id === eventId));
	let stats = $derived(progress(events, research.snapshot.images));
	let yearProgress = $derived.by(() => {
		const counts: Record<string, { total: number; reconstructed: number }> = {};
		for (const event of events) {
			const year = event.date.slice(0, 4);
			const count = (counts[year] ??= { total: 0, reconstructed: 0 });
			for (const look of looksOf(event)) {
				count.total += 1;
				if (look.configuration) count.reconstructed += 1;
			}
		}
		return Object.entries(counts).sort(([a], [b]) => a.localeCompare(b));
	});
	let promotions = $derived([...new Set(events.map((event) => event.promotion))].sort());
	let filtered = $derived(
		filterEvents(events, { search, status, year, promotion, newest }, research.snapshot.images)
	);
</script>

<SiteHead page="collection" />
<main class="research-page">
	{#if !researchEnabled}
		<h1>Research mode is off</h1>
		<p>Enable VITE_RESEARCH_MODE at build time to open the collection.</p>
		<a href={resolve('/')}>Return to the studio</a>
	{:else if selected}
		<EventWorkspace event={selected} />
	{:else}
		<p class="eyebrow">Historical collection</p>
		<h1>The research album</h1>
		<p class="muted">
			One event can hold several appearances and distinct looks. A reconstruction is a working
			interpretation, not automatic verification.
		</p>
		{#if eventId}<p role="alert">That event was not found. Choose an event below.</p>{/if}
		{#if research.error}<p role="alert">{research.error}</p>{/if}
		<dl class="stats">
			<div>
				<dt>Known events</dt>
				<dd>{stats.events}</dd>
			</div>
			<div>
				<dt>Appearances</dt>
				<dd>{stats.appearances}</dd>
			</div>
			<div>
				<dt>Reconstructed looks</dt>
				<dd>{stats.reconstructed}</dd>
			</div>
			<div>
				<dt>Verified looks</dt>
				<dd>{stats.verified}</dd>
			</div>
			<div>
				<dt>Pending looks</dt>
				<dd>{stats.pending}</dd>
			</div>
			<div>
				<dt>Events with images</dt>
				<dd>{stats.images}</dd>
			</div>
			<div>
				<dt>Events with visual leads</dt>
				<dd>{stats.leads}</dd>
			</div>
		</dl>
		<details>
			<summary>How progress is counted</summary>
			<p>
				Reconstructed looks have a saved configuration. Verified looks have both a configuration and
				verified status. Pending looks are all remaining looks, including unverified
				reconstructions. Images means a local file that the development service has checked; visual
				leads include explicitly identified sources that still need inspection.
			</p>
			<p>
				{stats.looks} total looks · {stats.leads} events with visual leads. Static snapshots omit private
				images and research notes.
			</p>
		</details>
		<ul class="year-progress" aria-label="Progress by year">
			{#each yearProgress as [item, count] (item)}
				<li>
					{item}: {count.reconstructed}/{count.total} looks reconstructed
				</li>{/each}
		</ul>
		<div class="filters">
			<label>
				Search collection<input
					type="search"
					bind:value={search}
					placeholder="Event, opponent, or date"
				/>
			</label>
			<label>
				Research filter<select bind:value={status}>
					<option value="">All events</option><option value="images">
						Has available reference images
					</option><option value="leads">Has visual research leads</option><option
						value="reconstructed"
					>
						Has reconstructions
					</option><option value="needs">Needs reconstruction</option><option value="verified">
						All looks verified
					</option>
				</select>
			</label>
			<label>
				Year<select bind:value={year}>
					<option value="">All years</option>{#each yearProgress as [item] (item)}<option>
							{item}
						</option>{/each}
				</select>
			</label>
			<label>
				Promotion<select bind:value={promotion}>
					<option value="">All promotions</option>{#each promotions as item (item)}<option>
							{item}
						</option>{/each}
				</select>
			</label>
			<label>
				Order<select bind:value={newest}>
					<option value={false}>Oldest first</option><option value={true}>Newest first</option>
				</select>
			</label>
		</div>
		<p class="muted">{filtered.length} events shown</p>
		<ol class="event-list">
			{#each filtered as event (event.id)}
				{@const availability = referenceAvailability(event, research.snapshot.images)}
				{@const looks = looksOf(event)}
				{@const previews = savedLooks([event]).filter(
					({ look }) =>
						look.verificationStatus === 'partial' || look.verificationStatus === 'verified'
				)}
				<li class="event-row">
					<div>
						<time datetime={event.date}>{event.date}</time>
						<p class="muted">{event.promotion} · {event.eventType}</p>
					</div>
					<div>
						<h2><a href={resolve(`/collection?event=${event.id}`)}>{event.name}</a></h2>
						{#if event.broadcastDate}<p class="muted">Broadcast {event.broadcastDate}</p>{/if}
						<p>{event.appearances.map((app) => app.description).join(' · ')}</p>
						<span class="badge">
							{event.appearances.length}
							{event.appearances.length === 1 ? 'appearance' : 'appearances'}
						</span><span class="badge">
							{looks.filter((look) => look.configuration).length}/{looks.length} looks reconstructed
						</span>
						<span class="badge">
							{[...new Set(event.appearances.map((app) => app.researchStatus))].join(' / ')}
						</span><span class="badge">
							{availability.images
								? 'Local image available'
								: availability.sources
									? 'External image source'
									: availability.leads
										? 'Visual research lead'
										: 'Documentary / no visual reference'}
						</span>
						<details>
							<summary>Appearances and looks</summary>{#each event.appearances as app (app.id)}<p>
									{app.description} · {app.broadcastStatus} · {app.looks.length}
									{app.looks.length === 1 ? 'look' : 'looks'}
								</p>{/each}
						</details>
					</div>
					<div class="event-actions">
						{#if previews.length}
							<div class="event-masks">
								{#each previews as { appearance, look, configuration } (`${appearance.id}/${look.id}`)}
									{@const template = registry.find(
										({ id, version }) =>
											id === configuration.templateId && version === configuration.templateVersion
									)}
									{#if template}
										<span
											class="event-mask"
											role="img"
											aria-label={`Saved mask for ${appearance.description} (${look.description ?? look.id})`}
										>
											<PaintMask
												{template}
												colors={configuration.paint}
												outline={configuration.outline}
											/>
										</span>
									{/if}
								{/each}
							</div>
						{/if}
						<a href={resolve(`/collection?event=${event.id}`)}>
							Research<span class="sr-only"> {event.name} {event.date}</span> →
						</a>
					</div>
				</li>
			{/each}
		</ol>
		{#if !filtered.length}<p class="empty">No events match these filters.</p>{/if}
	{/if}
</main>

<style>
	.event-actions,
	.event-masks {
		display: flex;
		align-items: center;
	}

	.event-actions {
		gap: 0.65rem;
	}

	.event-actions a {
		white-space: nowrap;
	}

	.event-masks {
		flex-wrap: wrap;
		gap: 0.25rem;
		max-width: 9.5rem;
	}

	.event-mask {
		flex: 0 0 3rem;
		padding: 0.15rem;
		border-radius: 0.35rem;
		background: #666570;
	}
</style>
