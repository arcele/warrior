// Local tooling only. Do not import this filesystem adapter into the frontend.
import {
	readdir,
	readFile,
	writeFile,
	rename,
	unlink,
	stat,
	open,
	realpath
} from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { format, resolveConfig } from 'prettier';
import type { PaintTemplate } from '../core/models';
import type { ArchiveEvent } from './models';
import { validateArchiveEvent, validateArchiveEvents } from './validation';

export type ArchiveRecord = { file: string; source: string; event: ArchiveEvent };

export async function readArchive(
	projectRoot: string,
	registry: readonly PaintTemplate[]
): Promise<ArchiveRecord[]> {
	const root = path.join(await realpath(projectRoot), 'data/archive/events');
	if ((await realpath(root)) !== root)
		throw new Error('Archive directories must not be symlinked.');
	const records: { file: string; source: string; value: unknown }[] = [];
	const years = await readdir(root, { withFileTypes: true });
	for (const year of years.sort((a, b) => a.name.localeCompare(b.name))) {
		if (!year.isDirectory() || !/^\d{4}$/.test(year.name))
			throw new Error(
				`Unexpected entry in events/: ${year.name}; use YYYY directories without symlinks.`
			);
		const directory = path.join(root, year.name);
		const files = await readdir(directory, { withFileTypes: true });
		for (const entry of files.sort((a, b) => a.name.localeCompare(b.name))) {
			if (/\.json\.(?:lock|[a-f0-9-]+\.tmp)$/.test(entry.name) && entry.isFile()) continue;
			if (!entry.isFile() || !entry.name.endsWith('.json'))
				throw new Error(
					`Unexpected event entry: ${year.name}/${entry.name}; expected a JSON file without symlinks.`
				);
			const file = path.join(directory, entry.name);
			const source = await readFile(file, 'utf8');
			let value: unknown;
			try {
				value = JSON.parse(source);
			} catch {
				throw new Error(`Invalid JSON: ${file}`);
			}
			records.push({ file, source, value });
		}
	}
	if (!records.length) throw new Error('No archive event JSON files found.');
	const validated = validateArchiveEvents(
		records.map(({ value }) => value),
		registry
	);
	if (!validated.ok) {
		throw new Error(
			validated.errors
				.map(({ path: field, message }) => {
					const index = Number(/^\[(\d+)\]/.exec(field)?.[1]);
					return `${records[index]?.file ?? root}: ${field}: ${message}`;
				})
				.join('\n')
		);
	}
	return validated.value.map((event, index) => {
		const { file, source } = records[index];
		if (
			path.basename(file) !== `${event.id}.json` ||
			path.basename(path.dirname(file)) !== event.date.slice(0, 4)
		) {
			throw new Error(
				`Event ${event.id} must be stored at events/${event.date.slice(0, 4)}/${event.id}.json`
			);
		}
		return { file, source, event };
	});
}

export async function writeArchiveRecord(
	record: ArchiveRecord,
	input: unknown,
	registry: readonly PaintTemplate[]
): Promise<ArchiveRecord> {
	const checked = validateArchiveEvent(input, registry);
	if (!checked.ok) throw new Error('Refusing to write an invalid archive event.');
	const event = checked.value;
	if (event.id !== record.event.id || event.date !== record.event.date)
		throw new Error('An import cannot move or rename an event.');
	const formatted = await format(JSON.stringify(checked.value), {
		...(await resolveConfig(record.file)),
		filepath: record.file
	});
	const temporary = `${record.file}.${randomUUID()}.tmp`;
	const lockFile = `${record.file}.lock`;
	let lock;
	try {
		lock = await open(lockFile, 'wx');
	} catch {
		throw new Error(
			'This archive event is already being edited. Retry after the other writer finishes.'
		);
	}
	try {
		await writeFile(temporary, formatted, { flag: 'wx', mode: (await stat(record.file)).mode });
		if ((await readFile(record.file, 'utf8')) !== record.source)
			throw new Error('The event changed during import. Retry against the current file.');
		await rename(temporary, record.file);
		return { file: record.file, source: formatted, event };
	} finally {
		await lock.close();
		await unlink(lockFile);
		await unlink(temporary).catch((error: unknown) => {
			if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error;
		});
	}
}
