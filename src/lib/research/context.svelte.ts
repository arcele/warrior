import { getContext, setContext } from 'svelte';
import { resolve } from '$app/paths';
import type { ResearchSnapshot } from './collection';
import type { ResearchEdit } from './edit';
import { validateArchiveEvents } from '../archive/validation';
import { templates } from '../templates';

const contextKey = Symbol('warrior-research');
export class ResearchState {
	snapshot = $state.raw<ResearchSnapshot>({
		events: [],
		revisions: {},
		images: {},
		writable: false,
		redacted: true
	});
	error = $state('');
	drafts = $state.raw<Record<string, import('../archive/models').ArchiveEvent>>({});
	get events() {
		return this.snapshot.events.map((event) => this.drafts[event.id] ?? event);
	}
	constructor(snapshot: ResearchSnapshot) {
		this.snapshot = snapshot;
	}
	async request(action: string, body?: unknown) {
		const response = await fetch(
			`${resolve('/').replace(/\/$/, '')}/__research/${action}`,
			body === undefined
				? { cache: 'no-store' }
				: {
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify(body)
					}
		);
		const result: unknown = await response.json();
		if (!response.ok)
			throw new Error(
				result && typeof result === 'object' && 'error' in result
					? String(result.error)
					: 'Local research request failed.'
			);
		if (
			!result ||
			typeof result !== 'object' ||
			!('events' in result) ||
			!Array.isArray(result.events)
		)
			throw new Error('Invalid research response.');
		const validated = validateArchiveEvents(result.events, Object.values(templates));
		if (!validated.ok) throw new Error('The research service returned invalid archive data.');
		this.snapshot = { ...(result as ResearchSnapshot), events: validated.value };
		this.error = '';
	}
	async refresh() {
		await this.request('archive');
	}
	async save(eventId: string, edit: ResearchEdit, revision: string) {
		await this.request('save', { eventId, expectedRevision: revision, edit });
		const drafts = { ...this.drafts };
		delete drafts[eventId];
		this.drafts = drafts;
	}
}
export function provideResearch(snapshot: ResearchSnapshot) {
	const state = new ResearchState(snapshot);
	setContext(contextKey, state);
	return state;
}
export const useResearch = () => getContext<ResearchState>(contextKey);
