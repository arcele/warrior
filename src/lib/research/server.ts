// Node-only research adapter. Never import this file into client components.
import { createHash } from 'node:crypto';
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { readArchive, writeArchiveRecord, type ArchiveRecord } from '../archive/files';
import { templates } from '../templates';
import { applyResearchEdit } from './edit';
import {
	publicEvent,
	publicGalleryEvents,
	scopedReferences,
	type ResearchSnapshot
} from './collection';

const registry = Object.values(templates);
export const revisionOf = (source: string) => createHash('sha256').update(source).digest('hex');
export const maxPrivateImageBytes = 10 * 1024 * 1024;

export async function privateImage(projectRoot: string, relative: string) {
	if (
		!relative.startsWith('data/archive/private/') ||
		relative.split(/[\\/]/).some((part) => part === '..' || part === '.' || !part) ||
		relative.includes('\0')
	)
		throw new Error('Invalid private image path.');
	const root = await realpath(projectRoot);
	const privateRoot = path.join(root, 'data/archive/private');
	const file = path.resolve(root, relative);
	if (
		(await realpath(privateRoot)) !== privateRoot ||
		!file.startsWith(privateRoot + path.sep) ||
		(await realpath(file)) !== file
	)
		throw new Error('Private images must stay inside the private directory without symlinks.');
	const info = await stat(file);
	if (!info.isFile() || info.size > maxPrivateImageBytes)
		throw new Error('Private images must be files smaller than 10 MB.');
	const bytes = await readFile(file);
	if (bytes.length > maxPrivateImageBytes) throw new Error('Image exceeds 10 MB.');
	const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
	const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
	const webp =
		bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
	const extension = path.extname(file).toLowerCase();
	if (png && extension === '.png') return { bytes, type: 'image/png' };
	if (jpeg && ['.jpg', '.jpeg'].includes(extension)) return { bytes, type: 'image/jpeg' };
	if (webp && extension === '.webp') return { bytes, type: 'image/webp' };
	throw new Error('Only matching PNG, JPEG, or WebP image files are supported.');
}

export async function gallerySnapshot(projectRoot: string) {
	const records = await readArchive(projectRoot, registry);
	return publicGalleryEvents(records.map(({ event }) => event));
}

export async function researchSnapshot(
	projectRoot: string,
	local = false,
	base = ''
): Promise<ResearchSnapshot> {
	const records = await readArchive(projectRoot, registry);
	return snapshotFromRecords(projectRoot, records, local, base);
}

async function snapshotFromRecords(
	projectRoot: string,
	records: ArchiveRecord[],
	local: boolean,
	base: string
): Promise<ResearchSnapshot> {
	const images: Record<string, string> = {};
	const checkedPaths = new Map<string, boolean>();
	if (local)
		for (const { event } of records)
			for (const entry of scopedReferences(event)) {
				const relative = entry.reference.localImagePath;
				if (!relative) continue;
				if (!checkedPaths.has(relative)) {
					const available = await privateImage(projectRoot, relative).then(
						() => true,
						() => false
					);
					checkedPaths.set(relative, available);
				}
				if (checkedPaths.get(relative)) {
					images[entry.key] = `${base}/__research/image?key=${encodeURIComponent(entry.key)}`;
				}
			}
	return {
		events: records.map(({ event }) => (local ? event : publicEvent(event))),
		revisions: Object.fromEntries(
			records.map((record) => [record.event.id, revisionOf(record.source)])
		),
		images,
		writable: local,
		redacted: !local
	};
}

export async function saveResearch(projectRoot: string, request: unknown, base = '') {
	if (
		!request ||
		typeof request !== 'object' ||
		Array.isArray(request) ||
		Object.keys(request).sort().join(',') !== 'edit,eventId,expectedRevision'
	)
		throw new Error('Invalid save request.');
	const { eventId, expectedRevision, edit } = request as {
		eventId: unknown;
		expectedRevision: unknown;
		edit: unknown;
	};
	if (typeof eventId !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(eventId))
		throw new Error('Invalid event identifier.');
	if (typeof expectedRevision !== 'string' || !/^[a-f0-9]{64}$/.test(expectedRevision))
		throw new Error('An expected event revision is required.');
	const records = await readArchive(projectRoot, registry);
	const index = records.findIndex(({ event }) => event.id === eventId);
	const record = records[index];
	if (!record) throw new Error('Event not found.');
	if (revisionOf(record.source) !== expectedRevision)
		throw new Error('Stale event revision. Reload the collection before replacing newer research.');
	const next = applyResearchEdit(record.event, edit, registry);
	records[index] = await writeArchiveRecord(record, next, registry);
	return snapshotFromRecords(projectRoot, records, true, base);
}
