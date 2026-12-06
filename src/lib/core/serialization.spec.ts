import { describe, expect, it } from 'vitest';
import { classic3 } from '../templates/classic-3';
import { createDefaultConfiguration } from './configuration';
import type { PaintTemplate } from './models';
import {
	decodeLook,
	deserializeConfiguration,
	encodeLook,
	maxAttireSwatches,
	maxConfigurationBytes,
	maxLookPayloadLength,
	serializeConfiguration,
	validateConfiguration
} from './serialization';

const registry = [classic3];

function unwrap<T>(result: { ok: true; value: T } | { ok: false; error: string }): T {
	if (!result.ok) throw new Error(result.error);
	return result.value;
}

function base64Url(json: string): string {
	return Buffer.from(json, 'utf8').toString('base64url');
}

function customLook() {
	return {
		templateVersion: 2,
		outline: { size: 3, color: '#abcdef' },
		attire: {
			tassels: ['#ff319f', '#a4ef20', '#ff319f'],
			kneepads: ['#ffffff', '#17171b', '#ffffff'],
			armbands: [],
			trunks: ['#abcdef'],
			wristbands: ['#17171b', '#ffffff']
		},
		templateId: 'classic-3',
		paint: {
			'black-core': '#000000',
			'yellow-inner': '#f2e600',
			'pink-main': '#e25a9a',
			'outer-border': '#ddaa99'
		},
		schemaVersion: 2
	};
}

describe('configuration serialization', () => {
	it('produces deterministic JSON and an unpadded UTF-8 payload for normalized equivalents', () => {
		const look = customLook();
		const json = unwrap(serializeConfiguration(look, registry));
		const canonical = unwrap(deserializeConfiguration(json, registry)).configuration;
		expect(Object.keys(canonical)).toEqual([
			'schemaVersion',
			'templateId',
			'templateVersion',
			'paint',
			'outline',
			'attire'
		]);
		expect(Object.keys(canonical.paint)).toEqual(classic3.regions.map(({ id }) => id));
		expect(canonical.paint['outer-border']).toBe('#DDAA99');
		expect(canonical.outline).toEqual({ color: '#ABCDEF', size: 3 });
		expect(Object.keys(canonical.attire)).toEqual([
			'trunks',
			'armbands',
			'wristbands',
			'tassels',
			'kneepads'
		]);
		expect(canonical.attire).toEqual({
			trunks: ['#ABCDEF'],
			armbands: [],
			wristbands: ['#17171B', '#FFFFFF'],
			tassels: ['#FF319F', '#A4EF20', '#FF319F'],
			kneepads: ['#FFFFFF', '#17171B', '#FFFFFF']
		});
		const encoded = unwrap(encodeLook(look, registry));
		expect(encoded).toMatch(/^[\w-]+$/);
		expect(encoded).toBe(base64Url(JSON.stringify(canonical)));
		expect(encoded.length).toBeLessThan(base64Url(json).length);
		expect(unwrap(encodeLook(canonical, registry))).toBe(encoded);
		expect(unwrap(decodeLook(encoded, registry))).toEqual({
			template: classic3,
			configuration: canonical
		});
	});

	it('opens previously shared formatted JSON and recopies it as compact JSON', () => {
		const look = customLook();
		const formatted = unwrap(serializeConfiguration(look, registry));
		const legacy = base64Url(formatted);
		const restored = unwrap(decodeLook(legacy, registry));
		const compact = unwrap(encodeLook(restored.configuration, registry));

		expect(formatted).toContain('\n  "schemaVersion"');
		expect(compact.length).toBeLessThan(legacy.length);
		expect(unwrap(decodeLook(compact, registry))).toEqual(restored);
	});

	it('opens older links with an empty kneepads list', () => {
		const look = customLook();
		const { trunks, armbands, wristbands, tassels } = look.attire;
		const legacy = { ...look, attire: { trunks, armbands, wristbands, tassels } };
		const result = unwrap(decodeLook(base64Url(JSON.stringify(legacy)), registry)).configuration;
		const expected = unwrap(
			validateConfiguration({ ...look, attire: { ...look.attire, kneepads: [] } }, registry)
		).configuration;
		expect(result).toEqual(expected);
	});

	it('distinguishes a missing outline from a zero-width outline with its own color', () => {
		const look = createDefaultConfiguration(classic3);
		delete look.outline;
		const absent = unwrap(decodeLook(unwrap(encodeLook(look, registry)), registry)).configuration;
		expect(Object.hasOwn(absent, 'outline')).toBe(false);

		look.outline = { color: '#13579b', size: 0 };
		const zero = unwrap(decodeLook(unwrap(encodeLook(look, registry)), registry)).configuration;
		expect(zero.outline).toEqual({ color: '#13579B', size: 0 });
	});

	it('rebuilds the data without sharing references with the input or defaults', () => {
		const look = customLook();
		const { configuration } = unwrap(validateConfiguration(look, registry));
		look.paint['outer-border'] = '#FFFFFF';
		look.attire.tassels.push('#000000');
		look.outline.size = 5;
		expect(configuration.paint['outer-border']).toBe('#DDAA99');
		expect(configuration.attire.tassels).toHaveLength(3);
		expect(configuration.outline?.size).toBe(3);

		const defaults = createDefaultConfiguration(classic3);
		const decoded = unwrap(
			decodeLook(unwrap(encodeLook(defaults, registry)), registry)
		).configuration;
		expect(decoded).toEqual(defaults);
		expect(decoded.paint).not.toBe(defaults.paint);
		expect(decoded.attire.tassels).not.toBe(defaults.attire.tassels);
		expect(decoded.outline).not.toBe(defaults.outline);
	});

	it('uses the exact template version and supports arbitrary region counts and UTF-8 IDs', () => {
		const first: PaintTemplate = {
			...classic3,
			id: '試作',
			version: 1,
			outlineRegionId: undefined,
			regions: [{ id: 'éclat', label: 'Accent', defaultColor: '#123456' }]
		};
		const latest: PaintTemplate = {
			...first,
			version: 2,
			regions: [...first.regions, { id: '__proto__', label: 'Accent', defaultColor: '#ABCDEF' }]
		};
		const look = createDefaultConfiguration(first);
		expect(look.outline).toBeUndefined();
		const encoded = unwrap(encodeLook(look, [latest, first]));
		expect(unwrap(decodeLook(encoded, [latest, first]))).toEqual({
			template: first,
			configuration: look
		});
		expect(decodeLook(encoded, [latest])).toEqual({ ok: false, error: 'unsupported-template' });

		const second = createDefaultConfiguration(latest);
		const restored = unwrap(
			decodeLook(unwrap(encodeLook(second, [latest])), [latest])
		).configuration;
		expect(restored).toEqual(second);
		expect(Object.hasOwn(restored.paint, '__proto__')).toBe(true);
		expect(Object.getPrototypeOf(restored.paint)).toBe(Object.prototype);
		expect(Reflect.get(restored.paint, '__proto__')).toBe('#ABCDEF');
	});
});

describe('validation failures', () => {
	it.each([
		[{ schemaVersion: 1 }, 'unsupported-schema'],
		[{ templateVersion: 1 }, 'unsupported-template'],
		[{ templateId: 'unknown' }, 'unsupported-template'],
		[{ selected: 'paint' }, 'invalid-configuration'],
		[{ paint: { 'outer-border': '#ABCDEF' } }, 'invalid-configuration'],
		[{ paint: { ...customLook().paint, other: '#FFFFFF' } }, 'invalid-configuration'],
		[{ paint: { ...customLook().paint, 'pink-main': '<svg />' } }, 'invalid-configuration'],
		[{ attire: { trunks: [] } }, 'invalid-configuration'],
		[{ attire: { ...customLook().attire, boots: [] } }, 'invalid-configuration'],
		[{ attire: { ...customLook().attire, kneepads: null } }, 'invalid-configuration'],
		[{ attire: { ...customLook().attire, kneepads: ['#FFFF'] } }, 'invalid-configuration'],
		[{ attire: { ...customLook().attire, trunks: '#FFFFFF' } }, 'invalid-configuration'],
		[{ attire: { ...customLook().attire, trunks: ['red'] } }, 'invalid-configuration'],
		[{ outline: null }, 'invalid-configuration'],
		[{ outline: { color: '#FFFFFF' } }, 'invalid-configuration'],
		[{ outline: { color: '#FFFFFF', size: 2, extra: true } }, 'invalid-configuration'],
		[{ outline: { color: '#FFF', size: 2 } }, 'invalid-configuration'],
		[{ outline: { color: '#FFFFFF', size: 5.5 } }, 'invalid-configuration'],
		[{ outline: { color: '#FFFFFF', size: 2.5 } }, 'invalid-configuration'],
		[{ outline: { color: '#FFFFFF', size: -1 } }, 'invalid-configuration']
	])('rejects invalid configuration data %j', (change, error) => {
		expect(decodeLook(base64Url(JSON.stringify({ ...customLook(), ...change })), registry)).toEqual(
			{
				ok: false,
				error
			}
		);
	});

	it('rejects missing fields, non-object JSON and own prototype keys from a link', () => {
		const { schemaVersion, templateId, templateVersion, attire } = customLook();
		for (const json of [
			JSON.stringify({ schemaVersion, templateId, templateVersion, attire }),
			'null',
			'[]',
			JSON.stringify(customLook()).replace('{', '{"__proto__":{"polluted":true},')
		]) {
			expect(decodeLook(base64Url(json), registry)).toEqual({
				ok: false,
				error: 'invalid-configuration'
			});
		}
		expect(Object.hasOwn(Object.prototype, 'polluted')).toBe(false);
	});

	it('rejects an outline on a template that cannot render one', () => {
		const noOutline = { ...classic3, outlineRegionId: undefined };
		expect(validateConfiguration(customLook(), [noOutline])).toEqual({
			ok: false,
			error: 'invalid-configuration'
		});
	});

	it.each(['', 'A', 'QQ==', 'Q+', 'QQ\n', 'Zh'])('rejects malformed Base64URL %j', (payload) => {
		expect(decodeLook(payload, registry)).toEqual({ ok: false, error: 'invalid-base64url' });
	});

	it('rejects invalid UTF-8 and malformed or partial JSON', () => {
		expect(decodeLook('_w', registry)).toEqual({ ok: false, error: 'invalid-utf8' });
		expect(decodeLook(base64Url('{"schemaVersion":2'), registry)).toEqual({
			ok: false,
			error: 'invalid-json'
		});
	});
});

describe('sharing limits', () => {
	it('accepts 64 swatches and rejects oversized collections on both boundaries', () => {
		const look = customLook();
		look.attire.tassels = Array<string>(maxAttireSwatches).fill('#123456');
		expect(encodeLook(look, registry).ok).toBe(true);
		look.attire.tassels.push('#654321');
		expect(encodeLook(look, registry)).toEqual({ ok: false, error: 'too-many-swatches' });
		expect(decodeLook(base64Url(JSON.stringify(look)), registry)).toEqual({
			ok: false,
			error: 'too-many-swatches'
		});
		expect(look.attire.tassels).toHaveLength(maxAttireSwatches + 1);
	});

	it('checks the JSON UTF-8 byte limit and the encoded character limit', () => {
		const look = JSON.stringify(customLook());
		const padded = look.padEnd(maxConfigurationBytes);
		expect(deserializeConfiguration(padded, registry).ok).toBe(true);
		expect(decodeLook(base64Url(padded), registry).ok).toBe(true);
		expect(deserializeConfiguration(padded + ' ', registry)).toEqual({
			ok: false,
			error: 'json-too-large'
		});
		expect(deserializeConfiguration('é'.repeat(maxConfigurationBytes / 2 + 1), registry)).toEqual({
			ok: false,
			error: 'json-too-large'
		});
		expect(decodeLook('A'.repeat(maxLookPayloadLength + 1), registry)).toEqual({
			ok: false,
			error: 'payload-too-large'
		});
	});

	it('rejects valid configurations that serialize past the JSON limit', () => {
		const large: PaintTemplate = {
			...classic3,
			regions: Array.from({ length: 250 }, (_, i) => ({
				id: '長い領域-' + i,
				label: 'Accent',
				defaultColor: '#123456'
			}))
		};
		expect(encodeLook(createDefaultConfiguration(large), [large])).toEqual({
			ok: false,
			error: 'json-too-large'
		});
	});
});
