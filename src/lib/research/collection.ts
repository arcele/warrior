import type {
	ArchiveAppearance,
	ArchiveEvent,
	ArchiveLook,
	ResearchReference
} from '../archive/models';
import type { StudioConfiguration } from '../core/models';

export type ResearchTarget = { eventId: string; appearanceId: string; lookId: string };
export type ResearchSnapshot = {
	events: ArchiveEvent[];
	revisions: Record<string, string>;
	images: Record<string, string>;
	writable: boolean;
	redacted: boolean;
};
export type ScopedReference = {
	reference: ResearchReference;
	scope: 'event' | 'appearance' | 'look';
	appearanceId?: string;
	lookId?: string;
	key: string;
};
type GalleryLook = Pick<ArchiveLook, 'id' | 'description' | 'configuration' | 'verificationStatus'>;
type GalleryAppearance = Omit<ArchiveAppearance, 'notes' | 'references' | 'looks'> & {
	looks: GalleryLook[];
};
export type GalleryEvent = Omit<ArchiveEvent, 'notes' | 'references' | 'appearances'> & {
	appearances: GalleryAppearance[];
};
export type SavedLook = {
	event: GalleryEvent;
	appearance: GalleryAppearance;
	look: GalleryLook;
	configuration: StudioConfiguration;
};

export function scopedReferences(
	event: ArchiveEvent,
	appearance?: ArchiveAppearance,
	look?: ArchiveLook
): ScopedReference[] {
	const entries: ScopedReference[] = [];
	function add(
		references: ResearchReference[],
		scope: ScopedReference['scope'],
		appearanceId?: string,
		lookId?: string
	) {
		for (const reference of references)
			entries.push({
				reference,
				scope,
				appearanceId,
				lookId,
				key: [event.id, scope, appearanceId ?? '-', lookId ?? '-', reference.id].join('/')
			});
	}
	add(event.references, 'event');
	for (const app of appearance ? [appearance] : event.appearances) {
		add(app.references, 'appearance', app.id);
		for (const item of look ? [look] : app.looks) add(item.references, 'look', app.id, item.id);
	}
	return entries;
}

export function referenceKind(reference: ResearchReference, available = false) {
	if (
		reference.scope === 'event-history' ||
		reference.type === 'event-results' ||
		reference.visualKind === 'documentary'
	)
		return 'documentary';
	if (available) return 'local-image';
	if (reference.localImagePath) return 'local-missing';
	if (
		reference.visualKind === 'image-source' ||
		reference.directImageUrl ||
		['photo', 'screenshot'].includes(reference.type)
	)
		return 'image-source';
	if (reference.visualKind === 'visual-lead') return 'visual-lead';
	return 'documentary';
}
export function referenceAvailability(event: ArchiveEvent, images: Record<string, string> = {}) {
	const kinds = scopedReferences(event).map(({ reference, key }) =>
		referenceKind(reference, !!images[key])
	);
	return {
		images: kinds.includes('local-image'),
		leads: kinds.some((kind) => kind !== 'documentary'),
		sources: kinds.includes('image-source')
	};
}
export const looksOf = (event: ArchiveEvent) => event.appearances.flatMap(({ looks }) => looks);
export const eventComplete = (event: ArchiveEvent) =>
	looksOf(event).every(
		(look) => look.configuration !== null && look.verificationStatus === 'verified'
	);
export function savedLooks(events: GalleryEvent[]): SavedLook[] {
	return events.flatMap((event) =>
		event.appearances.flatMap((appearance) =>
			appearance.looks.flatMap((look) =>
				look.configuration ? [{ event, appearance, look, configuration: look.configuration }] : []
			)
		)
	);
}
// Only the metadata displayed in the public gallery is published.
export function publicGalleryEvents(events: ArchiveEvent[]): GalleryEvent[] {
	return events.flatMap(
		({
			id,
			archiveSchemaVersion,
			name,
			date,
			broadcastDate,
			promotion,
			eventType,
			venue,
			location,
			appearances
		}) => {
			const eligible = appearances.flatMap(
				({
					id,
					type,
					description,
					opponents,
					participants,
					broadcastStatus,
					researchStatus,
					looks
				}) => {
					if (researchStatus !== 'partial' && researchStatus !== 'verified') return [];
					const published = looks.flatMap(
						({ id, description, configuration, verificationStatus }) =>
							configuration &&
							(verificationStatus === 'partial' || verificationStatus === 'verified')
								? [{ id, description, configuration, verificationStatus }]
								: []
					);
					return published.length
						? [
								{
									id,
									type,
									description,
									opponents,
									participants,
									broadcastStatus,
									researchStatus,
									looks: published
								}
							]
						: [];
				}
			);
			return eligible.length
				? [
						{
							id,
							archiveSchemaVersion,
							name,
							date,
							broadcastDate,
							promotion,
							eventType,
							venue,
							location,
							appearances: eligible
						}
					]
				: [];
		}
	);
}

export function progress(events: ArchiveEvent[], images: Record<string, string> = {}) {
	const looks = events.flatMap(looksOf);
	const reconstructed = looks.filter((look) => look.configuration !== null).length;
	const verified = looks.filter(
		(look) => look.configuration !== null && look.verificationStatus === 'verified'
	).length;
	const availability = events.map((event) => referenceAvailability(event, images));
	return {
		events: events.length,
		appearances: events.reduce((count, event) => count + event.appearances.length, 0),
		looks: looks.length,
		reconstructed,
		verified,
		pending: looks.length - verified,
		images: availability.filter((entry) => entry.images).length,
		leads: availability.filter((entry) => entry.leads).length
	};
}
export type CollectionFilter = {
	search: string;
	year: string;
	promotion: string;
	status: string;
	newest: boolean;
};
export function filterEvents(
	events: ArchiveEvent[],
	filter: CollectionFilter,
	images: Record<string, string> = {}
) {
	const query = filter.search.trim().toLocaleLowerCase();
	return events
		.filter((event) => {
			const available = referenceAvailability(event, images);
			const looks = looksOf(event);
			const haystack = [
				event.name,
				event.date,
				event.broadcastDate ?? '',
				...event.appearances.flatMap((app) => [
					app.description,
					...(app.opponents ?? []),
					...(app.participants ?? [])
				])
			]
				.join(' ')
				.toLocaleLowerCase();
			return (
				(!query || haystack.includes(query)) &&
				(!filter.year || event.date.startsWith(filter.year + '-')) &&
				(!filter.promotion || event.promotion === filter.promotion) &&
				(filter.status === 'images'
					? available.images
					: filter.status === 'leads'
						? available.leads
						: filter.status === 'reconstructed'
							? looks.some((look) => look.configuration !== null)
							: filter.status === 'needs'
								? looks.some((look) => look.configuration === null)
								: filter.status === 'verified'
									? eventComplete(event)
									: true)
			);
		})
		.sort(
			(a, b) =>
				(filter.newest ? -1 : 1) * (a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
		);
}

// Static snapshots intentionally omit every research note and private-image reference.
export function publicEvent(input: ArchiveEvent): ArchiveEvent {
	const event = structuredClone(input);
	const cleanReferences = (refs: ResearchReference[]) =>
		refs
			.filter((ref) => !ref.localImagePath)
			.map((ref) => {
				const next = { ...ref };
				delete next.notes;
				return next;
			});
	delete event.notes;
	event.references = cleanReferences(event.references);
	for (const app of event.appearances) {
		delete app.notes;
		app.references = cleanReferences(app.references);
		for (const look of app.looks) {
			delete look.notes;
			delete look.assumptions;
			look.references = cleanReferences(look.references);
		}
	}
	return event;
}

export function targetFromQuery(
	params: Pick<URLSearchParams, 'has' | 'get' | 'getAll'>,
	eventKey: 'researchEvent' | 'galleryEvent' = 'researchEvent'
): ResearchTarget | null {
	const fields = [eventKey, 'appearance', 'archiveLook'];
	if (!params.has(eventKey)) return null;
	if (fields.some((key) => params.getAll(key).length !== 1))
		throw new Error('Research links need one event, appearance, and look.');
	const [eventId, appearanceId, lookId] = fields.map((key) => params.get(key)!);
	if (![eventId, appearanceId, lookId].every((value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)))
		throw new Error('Invalid research identifier.');
	return { eventId, appearanceId, lookId };
}
export function findTarget(events: ArchiveEvent[], target: ResearchTarget) {
	const event = events.find((item) => item.id === target.eventId);
	const appearance = event?.appearances.find((item) => item.id === target.appearanceId);
	const look = appearance?.looks.find((item) => item.id === target.lookId);
	if (!event || !appearance || !look)
		throw new Error('This event, appearance, or look was not found in the collection.');
	return { event, appearance, look };
}
export function researchQuery(
	target: ResearchTarget,
	eventKey: 'researchEvent' | 'galleryEvent' = 'researchEvent'
) {
	return new URLSearchParams({
		[eventKey]: target.eventId,
		appearance: target.appearanceId,
		archiveLook: target.lookId
	}).toString();
}
