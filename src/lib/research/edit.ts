import type { PaintTemplate } from '../core/models';
import type { ArchiveEvent, ResearchReference } from '../archive/models';
import { attachReconstruction } from '../archive/import';
import { validateArchiveEvent } from '../archive/validation';
import { validateConfiguration } from '../core/serialization';

export type ResearchEdit = {
	action: 'save-look' | 'create-look';
	appearanceId: string;
	lookId: string;
	configuration?: unknown;
	overwrite?: boolean;
	description?: string;
	eventNotes?: string[];
	appearanceNotes?: string[];
	lookNotes?: string[];
	assumptions?: string[];
	researchStatus?: string;
	verificationStatus?: string;
	references?: {
		event?: ResearchReference[];
		appearance?: ResearchReference[];
		look?: ResearchReference[];
	};
};
const fields = [
	'action',
	'appearanceId',
	'lookId',
	'configuration',
	'overwrite',
	'description',
	'eventNotes',
	'appearanceNotes',
	'lookNotes',
	'assumptions',
	'researchStatus',
	'verificationStatus',
	'references'
];

export function applyResearchEdit(
	input: ArchiveEvent,
	value: unknown,
	registry: readonly PaintTemplate[]
): ArchiveEvent {
	if (
		!value ||
		typeof value !== 'object' ||
		Array.isArray(value) ||
		Object.keys(value).some((key) => !fields.includes(key))
	)
		throw new Error('Invalid research edit fields.');
	const edit = value as ResearchEdit;
	if (
		!['save-look', 'create-look'].includes(edit.action) ||
		![edit.appearanceId, edit.lookId].every(
			(id) => typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)
		)
	)
		throw new Error('Invalid research action or identifier.');
	if (edit.overwrite !== undefined && typeof edit.overwrite !== 'boolean')
		throw new Error('Overwrite must be explicit.');
	const validated = validateArchiveEvent(input, registry);
	if (!validated.ok) throw new Error('Invalid source archive event.');
	let event = validated.value;
	let app = event.appearances.find(({ id }) => id === edit.appearanceId);
	if (!app) throw new Error('Appearance not found.');
	if (edit.action === 'create-look') {
		if (
			Object.keys(edit).some(
				(key) => !['action', 'appearanceId', 'lookId', 'description'].includes(key)
			)
		)
			throw new Error('New looks start without a reconstruction or verified observations.');
		if (app.looks.some(({ id }) => id === edit.lookId))
			throw new Error('That look ID already exists.');
		app.looks.push({
			id: edit.lookId,
			...(edit.description !== undefined ? { description: edit.description } : {}),
			configuration: null,
			verificationStatus: 'unverified',
			references: [],
			observations: {
				paint: null,
				outline: null,
				attire: { trunks: null, wristbands: null, tassels: null, kneepads: null }
			}
		});
	} else {
		let look = app.looks.find(({ id }) => id === edit.lookId);
		if (!look) throw new Error('Look not found.');
		if (Object.hasOwn(edit, 'configuration')) {
			const result = validateConfiguration(edit.configuration, registry);
			if (!result.ok) throw new Error(`Invalid reconstruction: ${result.error}`);
			if (JSON.stringify(look.configuration) !== JSON.stringify(result.value.configuration)) {
				event = attachReconstruction(
					event,
					edit.appearanceId,
					edit.lookId,
					result.value.configuration,
					registry,
					{ overwrite: edit.overwrite }
				);
				app = event.appearances.find(({ id }) => id === edit.appearanceId)!;
				look = app.looks.find(({ id }) => id === edit.lookId)!;
			}
		}
		if (edit.eventNotes !== undefined) event.notes = edit.eventNotes;
		if (edit.appearanceNotes !== undefined) app.notes = edit.appearanceNotes;
		if (edit.lookNotes !== undefined) look.notes = edit.lookNotes;
		if (edit.assumptions !== undefined) look.assumptions = edit.assumptions;
		if (edit.description !== undefined) look.description = edit.description;
		if (edit.researchStatus !== undefined)
			Object.assign(app, { researchStatus: edit.researchStatus });
		if (edit.verificationStatus !== undefined)
			Object.assign(look, { verificationStatus: edit.verificationStatus });
		if (edit.references !== undefined) {
			if (
				!edit.references ||
				typeof edit.references !== 'object' ||
				Array.isArray(edit.references) ||
				Object.keys(edit.references).some((key) => !['event', 'appearance', 'look'].includes(key))
			)
				throw new Error('Invalid reference scope.');
			if (edit.references.event !== undefined) event.references = edit.references.event;
			if (edit.references.appearance !== undefined) app.references = edit.references.appearance;
			if (edit.references.look !== undefined) look.references = edit.references.look;
		}
	}
	const checked = validateArchiveEvent(event, registry);
	if (!checked.ok)
		throw new Error(checked.errors.map(({ path, message }) => `${path}: ${message}`).join('\n'));
	return checked.value;
}

export function hasUnsavedResearchChanges(
	changed: boolean,
	referencePending: boolean,
	signature: string,
	exportedSignature: string
): boolean {
	return referencePending || (changed && signature !== exportedSignature);
}

export function eventExport(event: ArchiveEvent, registry: readonly PaintTemplate[]) {
	const checked = validateArchiveEvent(event, registry);
	if (!checked.ok) throw new Error('Cannot export an invalid event.');
	return JSON.stringify(checked.value, null, 2) + '\n';
}
