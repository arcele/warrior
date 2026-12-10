import { attireCategories } from './attire';
import { createAttireColors, isStudioConfiguration } from './configuration';
import type { PaintTemplate, StudioConfiguration } from './models';

export const maxLookPayloadLength = 8192;
export const maxConfigurationBytes = 6144;
export const maxAttireSwatches = 64;

export type ConfigurationError =
	| 'invalid-configuration'
	| 'unsupported-schema'
	| 'unsupported-template'
	| 'too-many-swatches'
	| 'json-too-large'
	| 'payload-too-large'
	| 'invalid-base64url'
	| 'invalid-utf8'
	| 'invalid-json';

type Result<T> = { ok: true; value: T } | { ok: false; error: ConfigurationError };

type ValidatedLook = { configuration: StudioConfiguration; template: PaintTemplate };

const fields = ['schemaVersion', 'templateId', 'templateVersion', 'paint', 'attire'];

function isRecord(value: unknown): value is Record<string, unknown> {
	if (typeof value !== 'object' || value === null) return false;
	const prototype: unknown = Object.getPrototypeOf(value);
	return prototype === Object.prototype || prototype === null;
}

// The registry is trusted application data. Only an exact ID/version pair can be restored.
export function validateConfiguration(
	value: unknown,
	registry: readonly PaintTemplate[]
): Result<ValidatedLook> {
	if (
		!isRecord(value) ||
		!fields.every((key) => Object.hasOwn(value, key)) ||
		Object.keys(value).some((key) => key !== 'outline' && !fields.includes(key))
	) {
		return { ok: false, error: 'invalid-configuration' };
	}

	if (value.schemaVersion !== 2) return { ok: false, error: 'unsupported-schema' };

	const template = registry.find(
		({ id, version }) => id === value.templateId && version === value.templateVersion
	);
	if (!template) return { ok: false, error: 'unsupported-template' };

	const { attire, paint } = value;
	if (!isRecord(attire) || !isRecord(paint)) return { ok: false, error: 'invalid-configuration' };
	for (const { id } of attireCategories) {
		const swatches = attire[id];
		if (Array.isArray(swatches) && swatches.length > maxAttireSwatches) {
			return { ok: false, error: 'too-many-swatches' };
		}
	}

	if (Object.hasOwn(value, 'outline')) {
		const { outline } = value;
		if (
			!template.outlineRegionId ||
			!isRecord(outline) ||
			Object.keys(outline).length !== 2 ||
			!Object.hasOwn(outline, 'color') ||
			!Object.hasOwn(outline, 'size')
		) {
			return { ok: false, error: 'invalid-configuration' };
		}
	}

	// Older schema 2 looks may include armbands or predate kneepads.
	const currentAttire = { ...attire };
	delete currentAttire.armbands;
	const candidate = { ...value, attire: { kneepads: [], ...currentAttire } };
	if (!isStudioConfiguration(candidate, template))
		return { ok: false, error: 'invalid-configuration' };

	const configuration: StudioConfiguration = {
		schemaVersion: 2,
		templateId: template.id,
		templateVersion: template.version,
		paint: Object.fromEntries(
			template.regions.map(({ id }) => [id, candidate.paint[id].toUpperCase()])
		),
		...(candidate.outline && {
			outline: { color: candidate.outline.color.toUpperCase(), size: candidate.outline.size }
		}),
		attire: createAttireColors(({ id }) => candidate.attire[id].map((color) => color.toUpperCase()))
	};

	return { ok: true, value: { configuration, template } };
}

function withinJsonLimit(json: string): boolean {
	return (
		json.length <= maxConfigurationBytes &&
		new TextEncoder().encode(json).length <= maxConfigurationBytes
	);
}

export function serializeConfiguration(
	value: unknown,
	registry: readonly PaintTemplate[]
): Result<string> {
	const result = validateConfiguration(value, registry);
	if (!result.ok) return result;

	const json = JSON.stringify(result.value.configuration, null, 2);
	return withinJsonLimit(json) ? { ok: true, value: json } : { ok: false, error: 'json-too-large' };
}

function parseConfiguration(
	json: string,
	registry: readonly PaintTemplate[]
): Result<ValidatedLook> {
	let value: unknown;
	try {
		value = JSON.parse(json);
	} catch {
		return { ok: false, error: 'invalid-json' };
	}

	return validateConfiguration(value, registry);
}

export function deserializeConfiguration(
	json: string,
	registry: readonly PaintTemplate[]
): Result<ValidatedLook> {
	if (!withinJsonLimit(json)) return { ok: false, error: 'json-too-large' };
	return parseConfiguration(json, registry);
}

function toBase64Url(binary: string): string {
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function encodeLook(value: unknown, registry: readonly PaintTemplate[]): Result<string> {
	const result = validateConfiguration(value, registry);
	if (!result.ok) return result;

	const json = JSON.stringify(result.value.configuration);
	if (json.length > maxConfigurationBytes) return { ok: false, error: 'json-too-large' };
	const bytes = new TextEncoder().encode(json);
	if (bytes.length > maxConfigurationBytes) return { ok: false, error: 'json-too-large' };

	return { ok: true, value: toBase64Url(String.fromCharCode(...bytes)) };
}

export function decodeLook(
	payload: string,
	registry: readonly PaintTemplate[]
): Result<ValidatedLook> {
	if (payload.length > maxLookPayloadLength) return { ok: false, error: 'payload-too-large' };
	if (payload.length === 0 || payload.length % 4 === 1 || /[^A-Za-z0-9_-]/.test(payload)) {
		return { ok: false, error: 'invalid-base64url' };
	}

	const binary = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
	if (toBase64Url(binary) !== payload) return { ok: false, error: 'invalid-base64url' };
	if (binary.length > maxConfigurationBytes) return { ok: false, error: 'json-too-large' };

	let json: string;
	try {
		const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
		json = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
	} catch {
		return { ok: false, error: 'invalid-utf8' };
	}

	return parseConfiguration(json, registry);
}
