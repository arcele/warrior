import { parseArgs } from 'node:util';
import { templates } from '../templates';
import { readArchive, writeArchiveRecord } from './files';
import { attachReconstruction, decodeArchiveConfiguration } from './import';

const usage = `Local archive tooling (no network requests)
  npm run archive:validate
  npm run archive:import -- --event <id> --appearance <id> --look <id> --url '<full studio URL>'
  npm run archive:import -- --event <id> --appearance <id> --look <id> --payload '<encoded look>'
  Optional: --overwrite  --assumption 'Describe an estimated or assumed value' (repeatable)
IDs must already exist. Imports never mark a look historically verified.`;

export async function runArchiveCli(args: string[], projectRoot: string): Promise<string> {
	const [command, ...flags] = args;
	if (command !== 'validate' && command !== 'import') throw new Error(usage);
	const { values } = parseArgs({
		args: flags,
		strict: true,
		allowPositionals: false,
		options: {
			help: { type: 'boolean' },
			event: { type: 'string' },
			appearance: { type: 'string' },
			look: { type: 'string' },
			url: { type: 'string' },
			payload: { type: 'string' },
			overwrite: { type: 'boolean' },
			assumption: { type: 'string', multiple: true }
		}
	});
	if (values.help) return usage;
	if (command === 'validate' && Object.keys(values).length)
		throw new Error('archive:validate only accepts --help.');
	const registry = Object.values(templates);
	// Validate the complete inventory before any mutation, including duplicate IDs.
	const records = await readArchive(projectRoot, registry);
	if (command === 'validate') {
		const appearances = records.flatMap(({ event }) => event.appearances);
		const looks = appearances.flatMap(({ looks }) => looks);
		return `Archive valid: ${records.length} events, ${appearances.length} appearances, ${looks.length} looks, ${looks.filter(({ configuration }) => configuration !== null).length} reconstructions.`;
	}
	for (const key of ['event', 'appearance', 'look'] as const) {
		if (!values[key]) throw new Error(`Missing --${key}.\n${usage}`);
	}
	if ((values.url === undefined) === (values.payload === undefined))
		throw new Error('Supply exactly one of --url or --payload.');
	const configuration = decodeArchiveConfiguration(
		values.url !== undefined ? { url: values.url } : { payload: values.payload! },
		registry
	);
	const record = records.find(({ event }) => event.id === values.event);
	if (!record)
		throw new Error(
			`Event "${values.event}" not found. Use an event ID from data/archive/events/.`
		);
	const event = attachReconstruction(
		record.event,
		values.appearance!,
		values.look!,
		configuration,
		registry,
		{
			overwrite: values.overwrite,
			assumptions: values.assumption
		}
	);
	await writeArchiveRecord(record, event, registry);
	return `Imported ${event.id} / ${values.appearance} / ${values.look}. Reconstruction remains unverified. Review observations and assumptions separately.`;
}
