import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink, readdir } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { Readable } from 'node:stream';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ViteDevServer } from 'vite';
import type { ArchiveEvent, ResearchReference } from '../archive/models';
import { createDefaultConfiguration } from '../core/configuration';
import { encodeLook, decodeLook } from '../core/serialization';
import { templates } from '../templates';
import { readArchive, writeArchiveRecord } from '../archive/files';
import { researchMode, localWritesEnabled } from './flags';
import {
	filterEvents,
	progress,
	referenceAvailability,
	referenceKind,
	savedLooks,
	publicEvent,
	publicGalleryEvents,
	scopedReferences,
	targetFromQuery,
	findTarget,
	researchQuery
} from './collection';
import {
	applyResearchEdit,
	eventExport,
	hasUnsavedResearchChanges,
	type ResearchEdit
} from './edit';
import { researchSnapshot, saveResearch, privateImage, revisionOf } from './server';
import { installResearchMiddleware, maxResearchRequestBytes } from './dev-plugin';

const registry = Object.values(templates);
const config = () => createDefaultConfiguration(templates['classic-3']);
const roots: string[] = [];
afterEach(async () => {
	await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});
function reference(overrides: Partial<ResearchReference> = {}): ResearchReference {
	return {
		id: 'source',
		type: 'webpage',
		title: 'Test source',
		scope: 'appearance-details',
		url: 'https://example.test/source',
		verificationStatus: 'unverified',
		...overrides
	};
}
function fixture(): ArchiveEvent {
	return {
		archiveSchemaVersion: 1,
		id: '1990-01-01-fixture',
		name: 'Fixture event',
		date: '1990-01-01',
		promotion: 'WWF',
		eventType: 'ppv',
		references: [],
		notes: ['PRIVATE_SENTINEL event note'],
		appearances: [
			{
				id: 'main-event',
				type: 'match',
				description: 'Match against Fixture Opponent',
				opponents: ['Fixture Opponent'],
				broadcastStatus: 'televised',
				researchStatus: 'unresearched',
				references: [],
				notes: ['PRIVATE_SENTINEL appearance note'],
				looks: [
					{
						id: 'ring-attire',
						configuration: null,
						verificationStatus: 'unverified',
						references: [],
						notes: ['PRIVATE_SENTINEL look note'],
						assumptions: ['PRIVATE_SENTINEL assumption'],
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
const target = { eventId: '1990-01-01-fixture', appearanceId: 'main-event', lookId: 'ring-attire' };
function edit(overrides: Partial<ResearchEdit> = {}): ResearchEdit {
	return {
		action: 'save-look',
		appearanceId: target.appearanceId,
		lookId: target.lookId,
		configuration: config(),
		...overrides
	};
}
async function filesystem(event = fixture()) {
	const root = await mkdtemp(path.join(tmpdir(), 'warrior-m4a-'));
	roots.push(root);
	const folder = path.join(root, 'data/archive/events/1990');
	await mkdir(folder, { recursive: true });
	const file = path.join(folder, `${event.id}.json`);
	await writeFile(file, JSON.stringify(event, null, 2) + '\n');
	return { root, file };
}
const png = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+nmAAAAABJRU5ErkJggg==',
	'base64'
);

describe('collection data and research flag', () => {
	it('counts events, appearances, saved/verified/pending looks independently', () => {
		const event = fixture();
		const second = structuredClone(event.appearances[0]);
		second.id = 'interview';
		second.looks[0].id = 'backstage';
		second.looks[0].configuration = config();
		event.appearances.push(second);
		event.appearances[0].looks.push({
			...structuredClone(second.looks[0]),
			id: 'entrance',
			verificationStatus: 'verified'
		});
		expect(progress([event])).toMatchObject({
			events: 1,
			appearances: 2,
			looks: 3,
			reconstructed: 2,
			verified: 1,
			pending: 2,
			images: 0,
			leads: 0
		});
		expect(savedLooks([event])).toHaveLength(2);
		expect(
			new Set(savedLooks([event]).map((item) => item.appearance.id + '/' + item.look.id)).size
		).toBe(2);
	});
	it('never turns defaults or null configurations into historical gallery entries', () => {
		const event = fixture();
		event.appearances[0].looks[0].verificationStatus = 'verified';
		expect(savedLooks([event])).toEqual([]);
		expect(progress([event]).verified).toBe(0);
	});
	it('publishes only saved looks with at least partial research and verification', () => {
		const event = fixture();
		const first = event.appearances[0];
		first.researchStatus = 'partial';
		const verifiedLook = {
			...first.looks[0],
			configuration: config(),
			verificationStatus: 'verified' as const
		};
		first.looks = [
			verifiedLook,
			{ ...verifiedLook, id: 'partial', verificationStatus: 'partial' },
			{ ...verifiedLook, id: 'unverified', verificationStatus: 'unverified' },
			{ ...verifiedLook, id: 'placeholder', configuration: null }
		];
		event.appearances.push(
			{ ...first, id: 'pending', researchStatus: 'in-progress' },
			{ ...first, id: 'complete', researchStatus: 'verified' }
		);
		const other = fixture();
		other.id = 'hidden-event';
		event.references = [reference({ title: 'PRIVATE_SENTINEL source' })];
		const snapshot = publicGalleryEvents([event, other]);
		expect(snapshot.map(({ id }) => id)).toEqual([event.id]);
		expect(savedLooks(snapshot).map(({ appearance, look }) => [appearance.id, look.id])).toEqual([
			['main-event', 'ring-attire'],
			['main-event', 'partial'],
			['complete', 'ring-attire'],
			['complete', 'partial']
		]);
		expect(snapshot[0].appearances[0].opponents).toEqual(['Fixture Opponent']);
		expect(JSON.stringify(snapshot)).not.toMatch(
			/PRIVATE_SENTINEL|observations|references|assumptions/
		);
		expect(
			targetFromQuery(new URLSearchParams(researchQuery(target, 'galleryEvent')), 'galleryEvent')
		).toEqual(target);
	});

	it('separates available images, missing local files, image sources, visual leads, and documentary links', () => {
		const event = fixture();
		const local = reference({ id: 'local', localImagePath: 'data/archive/private/test.png' });
		expect(referenceKind(reference())).toBe('documentary');
		expect(referenceKind(reference({ type: 'event-results', visualKind: 'visual-lead' }))).toBe(
			'documentary'
		);
		expect(
			referenceKind(
				reference({ scope: 'event-history', directImageUrl: 'https://example.test/a.png' })
			)
		).toBe('documentary');
		expect(referenceKind(reference({ visualKind: 'visual-lead' }))).toBe('visual-lead');
		expect(referenceKind(reference({ type: 'photo' }))).toBe('image-source');
		expect(referenceKind(reference({ type: 'event-results' }), true)).toBe('documentary');
		expect(referenceKind(local)).toBe('local-missing');
		expect(referenceKind(local, true)).toBe('local-image');
		event.references = [local];
		const key = scopedReferences(event)[0].key;
		expect(referenceAvailability(event).images).toBe(false);
		expect(referenceAvailability(event, { [key]: '/__research/image?key=local' }).images).toBe(
			true
		);
	});
	it('filters names, dates, opponents and multiple appearances, including year/promotion/order', () => {
		const first = fixture();
		first.references = [reference({ visualKind: 'visual-lead' })];
		const later = {
			...structuredClone(first),
			id: '1998-01-01-fixture',
			date: '1998-01-01',
			promotion: 'WCW',
			references: []
		};
		later.appearances[0].looks[0].configuration = config();
		later.appearances[0].looks[0].verificationStatus = 'verified';
		const filters = { search: '', year: '', promotion: '', status: '', newest: false };
		expect(filterEvents([later, first], filters).map((event) => event.date)).toEqual([
			'1990-01-01',
			'1998-01-01'
		]);
		expect(filterEvents([first, later], { ...filters, newest: true })[0].id).toBe(later.id);
		for (const search of ['fixture opponent', '1990-01-01'])
			expect(filterEvents([first, later], { ...filters, search })).not.toHaveLength(0);
		expect(
			filterEvents([first, later], {
				...filters,
				year: '1998',
				promotion: 'WCW',
				status: 'verified'
			})
		).toEqual([later]);
		expect(filterEvents([first, later], { ...filters, status: 'leads' })).toEqual([first]);
		expect(filterEvents([first, later], { ...filters, status: 'images' })).toEqual([]);
		expect(filterEvents([first, later], { ...filters, status: 'needs' })).toEqual([first]);
		expect(filterEvents([first, later], { ...filters, status: 'reconstructed' })).toEqual([later]);
	});
	it('round-trips explicit research targets separately from ordinary share payloads', () => {
		expect(targetFromQuery(new URLSearchParams(researchQuery(target)))).toEqual(target);
		expect(targetFromQuery(new URLSearchParams('look=abc'))).toBeNull();
		expect(() =>
			targetFromQuery(new URLSearchParams('researchEvent=../bad&appearance=main&archiveLook=ring'))
		).toThrow('identifier');
		expect(() =>
			targetFromQuery(
				new URLSearchParams('researchEvent=a&researchEvent=b&appearance=main&archiveLook=ring')
			)
		).toThrow('one event');
		expect(findTarget([fixture()], target).look.configuration).toBeNull();
		const encoded = encodeLook(config(), registry);
		if (!encoded.ok) throw new Error(encoded.error);
		expect(decodeLook(encoded.value, registry).ok).toBe(true);
	});
	it('enables local writes only for explicit research dev mode, never build or preview', () => {
		expect(researchMode('true')).toBe(true);
		expect(researchMode(undefined)).toBe(false);
		expect(researchMode('false')).toBe(false);
		expect(localWritesEnabled({ command: 'serve', research: 'true', local: 'true' })).toBe(true);
		for (const options of [
			{ command: 'build', research: 'true', local: 'true' },
			{ command: 'serve', preview: true, research: 'true', local: 'true' },
			{ command: 'serve', research: 'false', local: 'true' },
			{ command: 'serve', research: 'true', local: 'false' }
		])
			expect(localWritesEnabled(options)).toBe(false);
	});
});

describe('research edits and static exports', () => {
	it('keeps edits made after the exported snapshot unsaved', () => {
		expect(hasUnsavedResearchChanges(true, false, 'edited', 'exported')).toBe(true);
		expect(hasUnsavedResearchChanges(true, false, 'exported', 'exported')).toBe(false);
		expect(hasUnsavedResearchChanges(false, false, 'baseline', '')).toBe(false);
	});
	it('warns about unapplied reference edits even after exporting the current snapshot', () => {
		expect(hasUnsavedResearchChanges(true, true, 'exported', 'exported')).toBe(true);
		expect(hasUnsavedResearchChanges(false, true, 'baseline', '')).toBe(true);
	});
	it('reuses reconstruction import while preserving observations, other looks, appearances and references', () => {
		const event = fixture();
		event.references = [reference()];
		event.appearances.push({ ...structuredClone(event.appearances[0]), id: 'other-match' });
		event.appearances[0].looks.push({
			...structuredClone(event.appearances[0].looks[0]),
			id: 'entrance'
		});
		const next = applyResearchEdit(event, edit(), registry);
		expect(next.appearances[0].looks[0].configuration).toEqual(config());
		expect(next.appearances[0].looks[0].observations).toEqual(
			event.appearances[0].looks[0].observations
		);
		expect(next.appearances[0].looks[0].verificationStatus).toBe('unverified');
		expect(next.references).toEqual(event.references);
		expect(next.appearances[1]).toEqual(event.appearances[1]);
		expect(next.appearances[0].looks[1]).toEqual(event.appearances[0].looks[1]);
		expect(event.appearances[0].looks[0].configuration).toBeNull();
	});
	it('protects existing configurations, but permits explicit overwrite and manual verification', () => {
		const saved = applyResearchEdit(fixture(), edit(), registry);
		const changed = { ...config(), outline: { color: '#FFFFFF', size: 0 } };
		expect(() => applyResearchEdit(saved, edit({ configuration: changed }), registry)).toThrow(
			'--overwrite'
		);
		const next = applyResearchEdit(
			saved,
			edit({
				configuration: changed,
				overwrite: true,
				verificationStatus: 'verified',
				lookNotes: ['Manually checked fixture']
			}),
			registry
		);
		expect(next.appearances[0].looks[0].verificationStatus).toBe('verified');
		expect(next.appearances[0].looks[0].configuration?.outline?.size).toBe(0);
		const newEdit = applyResearchEdit(next, edit({ overwrite: true }), registry);
		expect(newEdit.appearances[0].looks[0].verificationStatus).toBe('unverified');
	});
	it('creates independent unknown looks without renaming existing IDs', () => {
		const event = fixture();
		const next = applyResearchEdit(
			event,
			{
				action: 'create-look',
				appearanceId: 'main-event',
				lookId: 'entrance',
				description: 'Entrance'
			},
			registry
		);
		expect(next.appearances[0].looks).toHaveLength(2);
		expect(next.appearances[0].looks[1].configuration).toBeNull();
		expect(next.appearances[0].looks[1].observations.attire.trunks).toBeNull();
		expect(() =>
			applyResearchEdit(
				next,
				{ action: 'create-look', appearanceId: 'main-event', lookId: 'entrance' },
				registry
			)
		).toThrow('already exists');
	});
	it('validates complete exports and strips all notes, assumptions and private references from public snapshots', () => {
		const event = fixture();
		event.references = [
			reference({
				id: 'private-reference',
				localImagePath: 'data/archive/private/SECRET_FILE.png'
			}),
			reference({ id: 'public', notes: ['PRIVATE_SENTINEL source note'] })
		];
		const projection = publicEvent(event);
		const serialized = eventExport(projection, registry);
		expect(serialized).not.toContain('PRIVATE_SENTINEL');
		expect(serialized).not.toContain('SECRET_FILE');
		expect(serialized).not.toContain('private-reference');
		expect(JSON.parse(serialized)).toEqual(projection);
		expect(() => eventExport({ ...event, date: 'invalid' }, registry)).toThrow('invalid');
		expect(event.notes).toContain('PRIVATE_SENTINEL event note');
	});
	it.each([
		{ configuration: { bad: true } },
		{ lookId: '../elsewhere' },
		{ appearanceId: 'missing' },
		{ extraUiState: true },
		{ references: { look: [reference({ url: 'javascript:alert(1)' })] } }
	])('rejects invalid edits without mutating source %j', (change) => {
		const event = fixture();
		const before = structuredClone(event);
		expect(() => applyResearchEdit(event, { ...edit(), ...change }, registry)).toThrow();
		expect(event).toEqual(before);
	});
});

type Handler = (request: IncomingMessage, response: ServerResponse, next: () => void) => void;
async function harness(event = fixture()) {
	const files = await filesystem(event);
	let handler: Handler | undefined;
	installResearchMiddleware({
		config: { root: files.root, base: '/' },
		middlewares: {
			use: (value: Handler) => {
				handler = value;
			}
		}
	} as unknown as ViteDevServer);
	async function request(
		url: string,
		options: {
			method?: string;
			body?: unknown;
			headers?: Record<string, string>;
			remote?: string;
			raw?: string;
		} = {}
	) {
		const body = options.raw ?? (options.body === undefined ? '' : JSON.stringify(options.body));
		const input = Readable.from(body ? [Buffer.from(body)] : []) as unknown as IncomingMessage;
		Object.assign(input, {
			url,
			method: options.method ?? 'GET',
			headers: {
				host: '127.0.0.1:5173',
				origin: 'http://127.0.0.1:5173',
				'sec-fetch-site': 'same-origin',
				'content-type': 'application/json',
				...options.headers
			},
			socket: { remoteAddress: options.remote ?? '127.0.0.1', localAddress: '127.0.0.1' }
		});
		return new Promise<{ status: number; body: Buffer; headers: Record<string, string> }>(
			(resolve, reject) => {
				let status = 0;
				let headers: Record<string, string> = {};
				const response = {
					writeHead: (code: number, next: Record<string, string>) => {
						status = code;
						headers = next;
					},
					end: (value: string | Buffer) => resolve({ status, headers, body: Buffer.from(value) })
				} as unknown as ServerResponse;
				if (!handler) throw new Error('Middleware not installed');
				handler(input, response, () => reject(new Error('Request unexpectedly fell through')));
			}
		);
	}
	return { ...files, request };
}

describe('local persistence and middleware boundaries', () => {
	it('saves canonical JSON, updates snapshots/gallery counts, and rejects stale revisions', async () => {
		const { root, file } = await filesystem();
		const before = await readFile(file, 'utf8');
		const revision = revisionOf(before);
		const snapshot = await saveResearch(root, {
			eventId: target.eventId,
			expectedRevision: revision,
			edit: edit()
		});
		expect(snapshot.writable).toBe(true);
		expect(progress(snapshot.events).reconstructed).toBe(1);
		expect(savedLooks(snapshot.events)).toHaveLength(1);
		const saved = await readFile(file, 'utf8');
		expect(saved).not.toBe(before);
		expect(saved).not.toContain('localhost');
		expect(snapshot.revisions[target.eventId]).toBe(revisionOf(saved));
		expect(snapshot.events[0]).toEqual(JSON.parse(saved));
		await expect(
			saveResearch(root, { eventId: target.eventId, expectedRevision: revision, edit: edit() })
		).rejects.toThrow('Stale');
		expect(await readFile(file, 'utf8')).toBe(saved);
	});
	it('permits metadata-only updates without erasing a stored configuration', async () => {
		const event = applyResearchEdit(fixture(), edit(), registry);
		const { root } = await filesystem(event);
		const snapshot = await researchSnapshot(root, true);
		const updated = await saveResearch(root, {
			eventId: event.id,
			expectedRevision: snapshot.revisions[event.id],
			edit: {
				action: 'save-look',
				appearanceId: 'main-event',
				lookId: 'ring-attire',
				lookNotes: ['New note'],
				references: { look: [reference({ visualKind: 'visual-lead' })] }
			}
		});
		expect(updated.events[0].appearances[0].looks[0].configuration).toEqual(config());
		expect(updated.events[0].appearances[0].looks[0].notes).toEqual(['New note']);
	});
	it('serializes simultaneous writers rather than letting either overwrite a newer source', async () => {
		const { root, file } = await filesystem();
		const [record] = await readArchive(root, registry);
		const outcomes = await Promise.allSettled([
			writeArchiveRecord(record, applyResearchEdit(record.event, edit(), registry), registry),
			writeArchiveRecord(record, { ...record.event, notes: ['Other writer'] }, registry)
		]);
		expect(outcomes.filter((outcome) => outcome.status === 'fulfilled')).toHaveLength(1);
		expect(await readdir(path.dirname(file))).toEqual([path.basename(file)]);
	});
	it('gates requests by loopback, origin and content type, and caps body size', async () => {
		const { request, file } = await harness();
		const original = await readFile(file, 'utf8');
		const body = { eventId: target.eventId, expectedRevision: revisionOf(original), edit: edit() };
		for (const options of [
			{ remote: '192.168.1.10' },
			{ headers: { origin: 'http://evil.example' } },
			{ headers: { host: 'evil.example' } },
			{ headers: { origin: '' } },
			{ headers: { 'sec-fetch-site': 'cross-site' } }
		] as { remote?: string; headers?: Record<string, string> }[])
			expect((await request('/__research/save', { method: 'POST', body, ...options })).status).toBe(
				403
			);
		expect(
			(
				await request('/__research/save', {
					method: 'POST',
					body,
					headers: { 'content-type': 'text/plain' }
				})
			).status
		).toBe(400);
		expect(
			(
				await request('/__research/save', {
					method: 'POST',
					raw: 'x'.repeat(maxResearchRequestBytes + 1)
				})
			).status
		).toBe(400);
		expect((await request('/__research/save', { method: 'POST', raw: '{broken' })).status).toBe(
			400
		);
		expect(await readFile(file, 'utf8')).toBe(original);
		expect((await request('/__research/save', { method: 'POST', body })).status).toBe(200);
		expect((await request('/__research/save', { method: 'POST', body })).status).toBe(409);
	});
	it('rejects invalid identifiers/configurations and private path traversal without changing files', async () => {
		const { request, file } = await harness();
		const original = await readFile(file, 'utf8');
		for (const [eventId, change] of [
			['../escape', edit()],
			['1990-01-01-fixture', edit({ configuration: { bad: true } })],
			['1990-01-01-fixture', edit({ lookId: '../escape' })],
			[
				'1990-01-01-fixture',
				edit({
					references: {
						look: [reference({ localImagePath: 'data/archive/private/../../secret.png' })]
					}
				})
			]
		] as const) {
			expect(
				(
					await request('/__research/save', {
						method: 'POST',
						body: { eventId, expectedRevision: revisionOf(original), edit: change }
					})
				).status
			).toBe(400);
			expect(await readFile(file, 'utf8')).toBe(original);
		}
	});
	it('serves only existing referenced private image IDs with allowed types and sizes', async () => {
		const event = fixture();
		event.references = [reference({ localImagePath: 'data/archive/private/test.png' })];
		const { root, request } = await harness(event);
		const directory = path.join(root, 'data/archive/private');
		await mkdir(directory, { recursive: true });
		await writeFile(path.join(directory, 'test.png'), png);
		const snapshot = await researchSnapshot(root, true);
		const key = scopedReferences(event)[0].key;
		expect(snapshot.images[key]).toContain('/__research/image?key=');
		const response = await request(snapshot.images[key]);
		expect(response.status).toBe(200);
		expect(response.body).toEqual(png);
		expect(response.headers['Content-Type']).toBe('image/png');
		expect((await request('/__research/image?key=../../secret')).status).toBe(404);
		await writeFile(path.join(directory, 'bad.svg'), '<svg/>');
		await expect(privateImage(root, 'data/archive/private/bad.svg')).rejects.toThrow(
			'Only matching'
		);
		await expect(privateImage(root, 'data/archive/private/../events/file.png')).rejects.toThrow(
			'Invalid'
		);
		await writeFile(path.join(root, 'outside.png'), png);
		await symlink(path.join(root, 'outside.png'), path.join(directory, 'linked.png'));
		await expect(privateImage(root, 'data/archive/private/linked.png')).rejects.toThrow(
			'without symlinks'
		);
		const publicSnapshot = await researchSnapshot(root);
		expect(JSON.stringify(publicSnapshot)).not.toContain('test.png');
		expect(publicSnapshot.images).toEqual({});
		expect(publicSnapshot.writable).toBe(false);
	});
});
