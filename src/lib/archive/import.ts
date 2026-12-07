import type { PaintTemplate, StudioConfiguration } from '../core/models';
import { decodeLook, validateConfiguration } from '../core/serialization';
import type { ArchiveEvent } from './models';
import { validateArchiveEvent } from './validation';

export function decodeArchiveConfiguration(
	input: { url: string } | { payload: string },
	registry: readonly PaintTemplate[]
): StudioConfiguration {
	let payload: string;
	if ('url' in input) {
		let url: URL;
		try {
			url = new URL(input.url);
		} catch {
			throw new Error('Provide a full HTTP(S) studio URL, or use --payload for the encoded look.');
		}
		if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
			throw new Error('The studio URL must use HTTP(S) without credentials.');
		}
		const values = url.searchParams.getAll('look');
		if (values.length !== 1)
			throw new Error('The studio URL must contain exactly one ?look= value.');
		payload = values[0];
	} else payload = input.payload;
	const decoded = decodeLook(payload, registry);
	if (!decoded.ok)
		throw new Error(`Cannot import studio look: ${decoded.error}. No defaults were substituted.`);
	return decoded.value.configuration;
}

export function attachReconstruction(
	input: ArchiveEvent,
	appearanceId: string,
	lookId: string,
	configuration: unknown,
	registry: readonly PaintTemplate[],
	options: { overwrite?: boolean; assumptions?: string[] } = {}
): ArchiveEvent {
	const validated = validateArchiveEvent(input, registry);
	if (!validated.ok)
		throw new Error('The event is invalid. Run archive:validate before importing.');
	const event = validated.value;
	const appearance = event.appearances.find(({ id }) => id === appearanceId);
	if (!appearance)
		throw new Error(
			`Appearance "${appearanceId}" not found. Available: ${event.appearances.map(({ id }) => id).join(', ')}`
		);
	const look = appearance.looks.find(({ id }) => id === lookId);
	if (!look)
		throw new Error(
			`Look "${lookId}" not found. Available: ${appearance.looks.map(({ id }) => id).join(', ')}`
		);
	if (look.configuration !== null && !options.overwrite)
		throw new Error('This look already has a reconstruction. Use --overwrite to replace it.');
	const decoded = validateConfiguration(configuration, registry);
	if (!decoded.ok) throw new Error(`Cannot attach studio configuration: ${decoded.error}`);
	look.configuration = decoded.value.configuration;
	look.verificationStatus = 'unverified';
	const note =
		'Studio reconstruction imported without historical verification. Review unknown observations and document estimated or assumed values before verifying this look.';
	look.notes = [...new Set([...(look.notes ?? []), note])];
	if (options.assumptions?.length)
		look.assumptions = [...(look.assumptions ?? []), ...options.assumptions];
	const checked = validateArchiveEvent(event, registry);
	if (!checked.ok)
		throw new Error(checked.errors.map(({ path, message }) => `${path}: ${message}`).join('\n'));
	return checked.value;
}
