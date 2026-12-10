import { afterEach, describe, expect, it } from 'vitest';
import { readFile, writeFile, mkdir, mkdtemp, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { classic3 } from '../templates/classic-3';
import { createDefaultConfiguration } from '../core/configuration';
import { encodeLook, validateConfiguration } from '../core/serialization';
import type { StudioConfiguration } from '../core/models';
import type { ArchiveEvent, ResearchReference } from './models';
import { isCalendarDate, validateArchiveEvent, validateArchiveEvents } from './validation';
import { attachReconstruction, decodeArchiveConfiguration } from './import';
import { readArchive, writeArchiveRecord } from './files';
import { runArchiveCli } from './cli';

const registry = [classic3];
const projectRoot = fileURLToPath(new URL('../../../', import.meta.url));
const seedFilename = '1990-04-01-wrestlemania-vi.json';
const roots: string[] = [];
afterEach(async () => {
	await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

function fixture(): ArchiveEvent {
	return {
		archiveSchemaVersion: 1,
		id: '1990-04-01-wrestlemania-vi',
		name: 'WrestleMania VI',
		date: '1990-04-01',
		promotion: 'WWF',
		eventType: 'ppv',
		references: [],
		appearances: [
			{
				id: 'main-event',
				type: 'match',
				description: 'Match against Hulk Hogan',
				broadcastStatus: 'televised',
				researchStatus: 'unresearched',
				references: [],
				looks: [
					{
						id: 'ring-attire',
						configuration: null,
						verificationStatus: 'unverified',
						references: [],
						observations: {
							paint: null,
							outline: null,
							attire: {
								trunks: null,
								wristbands: null,
								tassels: null,
								kneepads: null
							}
						}
					}
				]
			}
		]
	};
}
function configuration(): StudioConfiguration {
	return {
		...createDefaultConfiguration(classic3),
		outline: { color: '#abcdef', size: 3 },
		attire: {
			trunks: ['#ff319f'],
			wristbands: ['#17171b', '#ffffff'],
			tassels: ['#ff319f', '#a4ef20', '#ff319f'],
			kneepads: []
		}
	};
}
function payload(config: unknown = configuration()) {
	const result = encodeLook(config, registry);
	if (!result.ok) throw new Error(result.error);
	return result.value;
}
async function localArchive() {
	const root = await mkdtemp(path.join(tmpdir(), 'warrior-archive-test-'));
	roots.push(root);
	const directory = path.join(root, 'data/archive/events/1990');
	await mkdir(directory, { recursive: true });
	const file = path.join(directory, seedFilename);
	await writeFile(file, JSON.stringify(fixture(), null, '\t') + '\n');
	return { root, file };
}
const importArgs = [
	'import',
	'--event',
	'1990-04-01-wrestlemania-vi',
	'--appearance',
	'main-event',
	'--look',
	'ring-attire'
];
const photo: ResearchReference = {
	id: 'owner-photo',
	type: 'photo',
	title: 'Owner-provided research photo',
	scope: 'appearance-details',
	localImagePath: 'data/archive/private/research photo.png',
	videoTimestamp: '01:23',
	page: '12',
	credit: 'Owner-provided; attribution pending',
	accessedOn: '2026-12-06',
	verificationStatus: 'unverified',
	notes: ['A fixture only; no image file is fabricated or required.']
};

describe('historical inventory validation', () => {
	it('validates the living dataset and retains the initial inventory special cases', async () => {
		const records = await readArchive(projectRoot, registry);
		expect(records.length).toBeGreaterThanOrEqual(25);
		const appearances = records.flatMap(({ event }) => event.appearances);
		expect(appearances.length).toBeGreaterThanOrEqual(26);
		expect(appearances.flatMap(({ looks }) => looks).length).toBeGreaterThanOrEqual(26);
		const event = (id: string) => records.find(({ event }) => event.id === id)!.event;
		expect(event('1990-11-22-survivor-series').appearances.map(({ id }) => id)).toEqual(
			expect.arrayContaining(['elimination-match', 'grand-finale'])
		);
		expect(event('1988-01-24-royal-rumble').eventType).toBe('special-event');
		expect(event('1992-08-29-summerslam').broadcastDate).toBe('1992-08-31');
		expect(
			appearances.filter(({ broadcastStatus }) => broadcastStatus === 'dark').map(({ id }) => id)
		).toEqual(expect.arrayContaining(['vs-dino-bravo', 'vs-owen-hart']));
	});
	it.each(['1988-02-29', '2000-02-29', '1992-08-29', '0001-01-01'])(
		'accepts calendar date %s',
		(date) => {
			expect(isCalendarDate(date)).toBe(true);
		}
	);
	it.each([
		'1990-02-29',
		'1900-02-29',
		'2000-02-30',
		'1992-04-31',
		'1992-00-01',
		'1992-13-01',
		'1992-01-00',
		'0000-01-01',
		'1992-8-29',
		'1992-08-29T00:00:00Z',
		null
	])('rejects calendar date %s', (date) => {
		expect(isCalendarDate(date)).toBe(false);
	});
	it('rejects duplicate IDs at each scope, but permits multiple looks and appearances', () => {
		const event = fixture();
		const second = structuredClone(event.appearances[0]);
		second.id = 'second-appearance';
		second.looks.push({ ...structuredClone(second.looks[0]), id: 'entrance' });
		event.appearances.push(second);
		expect(validateArchiveEvent(event, registry).ok).toBe(true);
		expect(validateArchiveEvents([event, event], registry).ok).toBe(false);
		second.id = event.appearances[0].id;
		expect(validateArchiveEvent(event, registry).ok).toBe(false);
		second.id = 'second-appearance';
		second.looks[1].id = second.looks[0].id;
		expect(validateArchiveEvent(event, registry).ok).toBe(false);
		second.looks[1].id = 'entrance';
		second.references = [photo, photo];
		expect(validateArchiveEvent(event, registry).ok).toBe(false);
	});
	it('preserves unknown, absent, partially known, and ordered/repeated attire observations distinctly', () => {
		const event = fixture();
		const observed = event.appearances[0].looks[0].observations;
		observed.paint = { 'outer-border': null, 'pink-main': '#FF319F' };
		observed.outline = { enabled: null, color: null, size: null };
		observed.attire = {
			trunks: ['#FF319F'],
			wristbands: [],
			tassels: [null, '#FF319F', '#FF319F'],
			kneepads: []
		};
		const result = validateArchiveEvent(event, registry);
		expect(result.ok).toBe(true);
		if (result.ok) expect(result.value.appearances[0].looks[0].observations).toEqual(observed);
	});
	it('drops the retired attire field from older observation files', () => {
		const event = fixture();
		const { attire } = event.appearances[0].looks[0].observations;
		const original = { ...attire };
		Object.assign(attire, { armbands: ['#123456'] });
		const result = validateArchiveEvent(event, registry);
		expect(result.ok).toBe(true);
		if (result.ok)
			expect(result.value.appearances[0].looks[0].observations.attire).toEqual(original);
		expect(Object.hasOwn(attire, 'armbands')).toBe(true);
	});

	it('accepts documented reference metadata at every level without requiring private files', () => {
		const event = fixture();
		event.references = [photo];
		event.appearances[0].references = [photo];
		event.appearances[0].looks[0].references = [photo];
		expect(validateArchiveEvent(event, registry).ok).toBe(true);
	});
	it.each([
		'archiveSchemaVersion',
		'eventType',
		'appearanceType',
		'researchStatus',
		'verificationStatus',
		'broadcastStatus',
		'date',
		'emptyLooks',
		'extraUiState',
		'invalidObservation',
		'invalidReference',
		'privateTraversal',
		'publicImage'
	])('rejects invalid %s', (field) => {
		const event = fixture();
		const appearance = event.appearances[0];
		const look = appearance.looks[0];
		switch (field) {
			case 'archiveSchemaVersion':
				Object.assign(event, { archiveSchemaVersion: 2 });
				break;
			case 'eventType':
				Object.assign(event, { eventType: 'concert' });
				break;
			case 'appearanceType':
				Object.assign(appearance, { type: 'dance' });
				break;
			case 'researchStatus':
				Object.assign(appearance, { researchStatus: 'done' });
				break;
			case 'verificationStatus':
				Object.assign(look, { verificationStatus: 'certain' });
				break;
			case 'broadcastStatus':
				Object.assign(appearance, { broadcastStatus: 'ppv' });
				break;
			case 'date':
				event.broadcastDate = '1990-02-30';
				break;
			case 'emptyLooks':
				appearance.looks = [];
				break;
			case 'extraUiState':
				Object.assign(event, { selectedRegion: 'outer-border' });
				break;
			case 'invalidObservation':
				Object.assign(look.observations.attire, { kneepads: false });
				break;
			case 'invalidReference':
				look.references = [{ ...photo, url: 'javascript:alert(1)' }];
				break;
			case 'privateTraversal':
				look.references = [
					{ ...photo, localImagePath: 'data/archive/private/../events/photo.png' }
				];
				break;
			case 'publicImage':
				look.references = [{ ...photo, localImagePath: 'static/photo.png' }];
				break;
		}
		expect(validateArchiveEvent(event, registry).ok).toBe(false);
	});
	it.each(['templateVersion', 'schemaVersion', 'paint', 'extra'])(
		'rejects invalid reconstructed %s',
		(field) => {
			const event = fixture();
			const config = configuration();
			if (field === 'templateVersion') config.templateVersion = 999;
			if (field === 'schemaVersion') Object.assign(config, { schemaVersion: 999 });
			if (field === 'paint') config.paint = { 'outer-border': '#FF831D' };
			if (field === 'extra') Object.assign(config, { selectedTab: 'attire' });
			event.appearances[0].looks[0].configuration = config;
			expect(validateArchiveEvent(event, registry).ok).toBe(false);
		}
	);
});

describe('studio reconstruction integration', () => {
	it.each(['absent', 'zero', 'enabled'])(
		'uses the existing codec for URL and payload imports with %s outline',
		(state) => {
			const config = configuration();
			if (state === 'absent') delete config.outline;
			if (state === 'zero') config.outline = { color: '#abcdef', size: 0 };
			const encoded = payload(config);
			const result = validateConfiguration(config, registry);
			if (!result.ok) throw new Error(result.error);
			expect(decodeArchiveConfiguration({ payload: encoded }, registry)).toEqual(
				result.value.configuration
			);
			expect(
				decodeArchiveConfiguration(
					{ url: `https://studio.example/base/?look=${encoded}` },
					registry
				)
			).toEqual(result.value.configuration);
		}
	);
	it.each([
		'https://example.test/',
		'https://example.test/?look=x&look=x',
		'https://example.test/?look=%3Csvg%3E',
		'file:///tmp/?look=x',
		'not a url'
	])('rejects invalid share URL %s', (url) => {
		expect(() => decodeArchiveConfiguration({ url }, registry)).toThrow();
	});
	it('rejects unsupported template versions and oversized payloads without defaults', () => {
		const config = { ...configuration(), templateVersion: 999 };
		const encoded = Buffer.from(JSON.stringify(config)).toString('base64url');
		expect(() => decodeArchiveConfiguration({ payload: encoded }, registry)).toThrow(
			'unsupported-template'
		);
		expect(() => decodeArchiveConfiguration({ payload: 'a'.repeat(8193) }, registry)).toThrow(
			'payload-too-large'
		);
	});
	it('preserves metadata/observations, isolates the selected look, and resets verification on overwrite', () => {
		const event = fixture();
		const look = event.appearances[0].looks[0];
		look.references = [photo];
		look.assumptions = ['Original assumption'];
		look.notes = ['Original note'];
		look.verificationStatus = 'verified';
		event.appearances[0].looks.push({ ...structuredClone(look), id: 'entrance' });
		const imported = attachReconstruction(
			event,
			'main-event',
			'ring-attire',
			configuration(),
			registry,
			{ assumptions: ['Estimated tassel color'] }
		);
		const result = imported.appearances[0].looks[0];
		expect(result.references).toEqual(look.references);
		expect(result.observations).toEqual(look.observations);
		expect(result.notes).toContain('Original note');
		expect(result.assumptions).toEqual(['Original assumption', 'Estimated tassel color']);
		expect(result.verificationStatus).toBe('unverified');
		expect(imported.appearances[0].looks[1]).toEqual(event.appearances[0].looks[1]);
		expect(event.appearances[0].looks[0].configuration).toBeNull();
		expect(() =>
			attachReconstruction(imported, 'main-event', 'ring-attire', configuration(), registry)
		).toThrow('--overwrite');
		expect(
			attachReconstruction(imported, 'main-event', 'ring-attire', configuration(), registry, {
				overwrite: true
			}).appearances[0].looks[0].verificationStatus
		).toBe('unverified');
	});
});

describe('local archive commands and writes', () => {
	it('validates without writing, imports URL/payloads, protects overwrites, and writes readable JSON', async () => {
		const { root, file } = await localArchive();
		const original = await readFile(file, 'utf8');
		expect(await runArchiveCli(['validate'], root)).toContain(
			'1 events, 1 appearances, 1 looks, 0 reconstructions'
		);
		expect(await readFile(file, 'utf8')).toBe(original);
		expect(
			await runArchiveCli(
				[
					...importArgs,
					'--url',
					`http://localhost:5173/?look=${payload()}`,
					'--assumption',
					'Estimated pink'
				],
				root
			)
		).toContain('unverified');
		const saved = await readFile(file, 'utf8');
		expect(saved).toMatch(/\n\s+"archiveSchemaVersion"/);
		expect(saved).not.toContain('localhost');
		const records = await readArchive(root, registry);
		expect(records[0].event.appearances[0].looks[0].configuration?.attire.tassels).toEqual([
			'#FF319F',
			'#A4EF20',
			'#FF319F'
		]);
		await expect(runArchiveCli([...importArgs, '--payload', payload()], root)).rejects.toThrow(
			'--overwrite'
		);
		expect(await readFile(file, 'utf8')).toBe(saved);
		expect(
			await runArchiveCli([...importArgs, '--payload', payload(), '--overwrite'], root)
		).toContain('unverified');
	});
	it('does not change files after failed input, target lookup, or dataset validation', async () => {
		const { root, file } = await localArchive();
		const original = await readFile(file, 'utf8');
		for (const args of [
			[...importArgs, '--payload', 'bad'],
			[...importArgs, '--payload', payload(), '--url', 'https://example.test'],
			[...importArgs.slice(0, 4), 'missing', ...importArgs.slice(5), '--payload', payload()],
			[
				'import',
				'--event',
				'../escape',
				'--appearance',
				'main-event',
				'--look',
				'ring-attire',
				'--payload',
				payload()
			],
			[...importArgs, '--payload', payload(), '--assumption', ''],
			['validate', '--overwrite']
		]) {
			await expect(runArchiveCli(args, root)).rejects.toThrow();
			expect(await readFile(file, 'utf8')).toBe(original);
		}
		await writeFile(file, '{broken json');
		await expect(runArchiveCli([...importArgs, '--payload', payload()], root)).rejects.toThrow(
			'Invalid JSON'
		);
		expect(await readFile(file, 'utf8')).toBe('{broken json');
	});
	it('refuses invalid writes and detects an event changed since loading', async () => {
		const { root, file } = await localArchive();
		const [record] = await readArchive(root, registry);
		const invalid = { ...record.event, eventType: 'invalid' };
		await expect(writeArchiveRecord(record, invalid, registry)).rejects.toThrow('invalid');
		expect(await readFile(file, 'utf8')).toBe(record.source);
		await writeFile(file, record.source + '\n');
		await expect(writeArchiveRecord(record, record.event, registry)).rejects.toThrow(
			'changed during import'
		);
		expect(await readFile(file, 'utf8')).toBe(record.source + '\n');
		expect(await readdir(path.dirname(file))).toEqual([path.basename(file)]);
	});
	it('rejects wrong filenames and year directories', async () => {
		const { root, file } = await localArchive();
		const event = fixture();
		event.id = 'other-event';
		await writeFile(file, JSON.stringify(event));
		await expect(readArchive(root, registry)).rejects.toThrow('must be stored');
		event.id = '1990-04-01-wrestlemania-vi';
		event.date = '1991-04-01';
		await writeFile(file, JSON.stringify(event));
		await expect(readArchive(root, registry)).rejects.toThrow('events/1991');
	});
});
