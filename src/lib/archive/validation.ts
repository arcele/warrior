import { attireCategories } from '../core/attire';
import { isHexColor, maxOutlineSize } from '../core/configuration';
import type { PaintTemplate } from '../core/models';
import { validateConfiguration } from '../core/serialization';
import {
	archiveSchemaVersion,
	appearanceTypes,
	eventTypes,
	referenceTypes,
	researchStatuses,
	verificationStatuses,
	type ArchiveEvent,
	type ArchiveResult,
	type ValidationIssue
} from './models';

const oneOf = (value: unknown, choices: readonly string[]) =>
	typeof value === 'string' && choices.includes(value);
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const text = (value: unknown): value is string =>
	typeof value === 'string' && value.trim().length > 0;
const record = (value: unknown): value is Record<string, unknown> =>
	value !== null &&
	typeof value === 'object' &&
	!Array.isArray(value) &&
	[Object.prototype, null].includes(Object.getPrototypeOf(value) as object | null);

export function isCalendarDate(value: unknown): value is string {
	if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const [year, month, day] = value.split('-').map(Number);
	const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
	const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
	return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
}

function webUrl(value: unknown) {
	if (!text(value)) return false;
	try {
		const url = new URL(value);
		return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
	} catch {
		return false;
	}
}

function privateImagePath(value: unknown) {
	return (
		text(value) &&
		value.startsWith('data/archive/private/') &&
		!value.includes('\\') &&
		!value.includes('\0') &&
		value.split('/').every((part) => part !== '' && part !== '.' && part !== '..')
	);
}

// This validator has no filesystem, Svelte, browser, or network requirements.
export function validateArchiveEvent(
	value: unknown,
	registry: readonly PaintTemplate[]
): ArchiveResult<ArchiveEvent> {
	const errors: ValidationIssue[] = [];
	const issue = (path: string, message: string) => {
		errors.push({ path, message });
	};
	function check(valid: boolean, path: string, message: string) {
		if (!valid) issue(path, message);
	}
	function shape(
		input: unknown,
		path: string,
		required: string[],
		optional: string[] = []
	): input is Record<string, unknown> {
		if (!record(input)) {
			issue(path, 'Expected an object');
			return false;
		}
		for (const key of required)
			check(Object.hasOwn(input, key), `${path}.${key}`, 'Required field');
		for (const key of Object.keys(input))
			check([...required, ...optional].includes(key), `${path}.${key}`, 'Unknown field');
		return true;
	}
	function optional(
		input: Record<string, unknown>,
		key: string,
		path: string,
		valid: (v: unknown) => boolean,
		message: string
	) {
		if (Object.hasOwn(input, key)) check(valid(input[key]), `${path}.${key}`, message);
	}
	const strings = (input: unknown) => Array.isArray(input) && input.every(text);
	function metadata(input: Record<string, unknown>, path: string) {
		optional(input, 'notes', path, strings, 'Expected an array of nonempty notes');
	}
	function identified(input: Record<string, unknown>, path: string) {
		check(
			text(input.id) && idPattern.test(input.id),
			`${path}.id`,
			'Use a lowercase, hyphen-separated ID'
		);
	}
	function list(
		input: unknown,
		path: string,
		visit: (value: unknown, path: string) => void,
		nonempty = false
	) {
		if (!Array.isArray(input)) {
			issue(path, 'Expected an array');
			return;
		}
		if (nonempty) check(input.length > 0, path, 'At least one entry is required');
		const ids = new Set<unknown>();
		input.forEach((item: unknown, index) => {
			const itemPath = `${path}[${index}]`;
			if (record(item)) {
				check(!ids.has(item.id), `${itemPath}.id`, 'Duplicate ID in this collection');
				ids.add(item.id);
			}
			visit(item, itemPath);
		});
	}
	function reference(input: unknown, path: string) {
		if (
			!shape(
				input,
				path,
				['id', 'type', 'title', 'scope', 'verificationStatus'],
				[
					'visualKind',
					'url',
					'directImageUrl',
					'localImagePath',
					'videoTimestamp',
					'page',
					'credit',
					'accessedOn',
					'notes'
				]
			)
		)
			return;
		identified(input, path);
		metadata(input, path);
		optional(
			input,
			'visualKind',
			path,
			(value) => oneOf(value, ['image-source', 'visual-lead', 'documentary']),
			'Unknown visual reference kind'
		);
		check(oneOf(input.type, referenceTypes), `${path}.type`, 'Unknown reference type');
		check(text(input.title), `${path}.title`, 'Expected a nonempty title');
		check(
			oneOf(input.scope, ['event-history', 'appearance-details']),
			`${path}.scope`,
			'Unknown reference scope'
		);
		check(
			oneOf(input.verificationStatus, verificationStatuses),
			`${path}.verificationStatus`,
			'Unknown verification status'
		);
		for (const key of ['url', 'directImageUrl'])
			optional(input, key, path, webUrl, 'Expected an absolute HTTP(S) URL without credentials');
		optional(
			input,
			'localImagePath',
			path,
			privateImagePath,
			'Use a relative path under data/archive/private/ without traversal'
		);
		optional(
			input,
			'videoTimestamp',
			path,
			(v) => text(v) && /^\d{1,3}:[0-5]\d(?::[0-5]\d)?$/.test(v),
			'Use MM:SS or HH:MM:SS'
		);
		for (const key of ['page', 'credit'])
			optional(input, key, path, text, 'Expected nonempty text');
		optional(input, 'accessedOn', path, isCalendarDate, 'Expected a valid YYYY-MM-DD date');
	}
	function observations(input: unknown, path: string) {
		if (!shape(input, path, ['paint', 'outline', 'attire'])) return;
		if (input.paint !== null) {
			if (!record(input.paint)) issue(`${path}.paint`, 'Use null or a region/color object');
			else
				for (const [id, color] of Object.entries(input.paint)) {
					check(idPattern.test(id), `${path}.paint.${id}`, 'Invalid region ID');
					check(
						color === null || isHexColor(color),
						`${path}.paint.${id}`,
						'Use #RRGGBB or null for an unknown color'
					);
				}
		}
		if (
			input.outline !== null &&
			shape(input.outline, `${path}.outline`, ['enabled', 'color', 'size'])
		) {
			const { enabled, color, size } = input.outline;
			check(
				enabled === null || typeof enabled === 'boolean',
				`${path}.outline.enabled`,
				'Use true, false, or null'
			);
			check(color === null || isHexColor(color), `${path}.outline.color`, 'Use #RRGGBB or null');
			check(
				size === null ||
					(typeof size === 'number' &&
						Number.isInteger(size) &&
						size >= 0 &&
						size <= maxOutlineSize),
				`${path}.outline.size`,
				'Use null or a studio thickness from 0 to 5'
			);
		}
		const categories = attireCategories.map(({ id }) => id);
		if (shape(input.attire, `${path}.attire`, categories, ['armbands'])) {
			for (const category of categories) {
				const colors = input.attire[category];
				check(
					colors === null ||
						(Array.isArray(colors) &&
							colors.every((color: unknown) => color === null || isHexColor(color))),
					`${path}.attire.${category}`,
					'Use null (unknown), [] (absent), or an ordered array of colors/null'
				);
			}
		}
	}
	function look(input: unknown, path: string) {
		if (
			!shape(
				input,
				path,
				['id', 'configuration', 'observations', 'verificationStatus', 'references'],
				['description', 'assumptions', 'notes']
			)
		)
			return;
		identified(input, path);
		metadata(input, path);
		optional(input, 'description', path, text, 'Expected nonempty text');
		optional(input, 'assumptions', path, strings, 'Expected an array of nonempty assumptions');
		check(
			oneOf(input.verificationStatus, verificationStatuses),
			`${path}.verificationStatus`,
			'Unknown verification status'
		);
		if (input.configuration !== null) {
			const result = validateConfiguration(input.configuration, registry);
			if (!result.ok) issue(`${path}.configuration`, result.error);
		}
		observations(input.observations, `${path}.observations`);
		list(input.references, `${path}.references`, reference);
	}
	function appearance(input: unknown, path: string) {
		if (
			!shape(
				input,
				path,
				['id', 'type', 'description', 'broadcastStatus', 'researchStatus', 'looks', 'references'],
				['opponents', 'participants', 'notes']
			)
		)
			return;
		identified(input, path);
		metadata(input, path);
		check(oneOf(input.type, appearanceTypes), `${path}.type`, 'Unknown appearance type');
		check(text(input.description), `${path}.description`, 'Expected nonempty text');
		check(
			oneOf(input.broadcastStatus, ['televised', 'dark', 'unknown']),
			`${path}.broadcastStatus`,
			'Unknown broadcast status'
		);
		check(
			oneOf(input.researchStatus, researchStatuses),
			`${path}.researchStatus`,
			'Unknown research status'
		);
		for (const key of ['opponents', 'participants'])
			optional(input, key, path, strings, 'Expected an array of known names; omit if unknown');
		list(input.looks, `${path}.looks`, look, true);
		list(input.references, `${path}.references`, reference);
	}
	if (
		shape(
			value,
			'event',
			[
				'archiveSchemaVersion',
				'id',
				'name',
				'date',
				'promotion',
				'eventType',
				'references',
				'appearances'
			],
			['broadcastDate', 'venue', 'location', 'notes']
		)
	) {
		identified(value, 'event');
		metadata(value, 'event');
		check(
			value.archiveSchemaVersion === archiveSchemaVersion,
			'event.archiveSchemaVersion',
			'Unsupported archive schema; expected 1'
		);
		for (const key of ['name', 'promotion'])
			check(text(value[key]), `event.${key}`, 'Expected nonempty text');
		check(isCalendarDate(value.date), 'event.date', 'Expected a valid YYYY-MM-DD calendar date');
		optional(value, 'broadcastDate', 'event', isCalendarDate, 'Expected a valid YYYY-MM-DD date');
		for (const key of ['venue', 'location'])
			optional(value, key, 'event', text, 'Expected nonempty text; omit if unknown');
		check(oneOf(value.eventType, eventTypes), 'event.eventType', 'Unknown event type');
		list(value.references, 'event.references', reference);
		list(value.appearances, 'event.appearances', appearance, true);
	}
	if (errors.length) return { ok: false, errors };
	const event = structuredClone(value) as ArchiveEvent;
	// Canonicalize legacy-compatible studio values through the existing codec,
	// never by filling historical observations from studio defaults.
	for (const appearance of event.appearances)
		for (const look of appearance.looks) {
			Reflect.deleteProperty(look.observations.attire, 'armbands');
			if (look.configuration !== null) {
				const result = validateConfiguration(look.configuration, registry);
				if (result.ok) look.configuration = result.value.configuration;
			}
		}
	return { ok: true, value: event };
}

export function validateArchiveEvents(
	values: unknown[],
	registry: readonly PaintTemplate[]
): ArchiveResult<ArchiveEvent[]> {
	const events: ArchiveEvent[] = [];
	const errors: ValidationIssue[] = [];
	const ids = new Set<string>();
	values.forEach((value, index) => {
		const result = validateArchiveEvent(value, registry);
		if (!result.ok) {
			errors.push(
				...result.errors.map(({ path, message }) => ({ path: `[${index}].${path}`, message }))
			);
		} else {
			if (ids.has(result.value.id))
				errors.push({ path: `[${index}].event.id`, message: 'Duplicate event ID' });
			ids.add(result.value.id);
			events.push(result.value);
		}
	});
	return errors.length ? { ok: false, errors } : { ok: true, value: events };
}
