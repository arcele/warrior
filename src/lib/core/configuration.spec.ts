import { describe, expect, it } from 'vitest';
import { classic3 as template } from '../templates/classic-3';
import {
	createDefaultConfiguration,
	isHexColor,
	isStudioConfiguration,
	setPaintColor
} from './configuration';
import type { PaintTemplate } from './models';

describe('studio configuration', () => {
	it('creates deterministic, serializable defaults', () => {
		const config = createDefaultConfiguration(template);
		expect(config).toEqual({
			schemaVersion: 1,
			templateId: 'classic-3',
			templateVersion: 2,
			paint: {
				'outer-border': '#EAC0A8',
				'pink-main': '#E25A9A',
				'yellow-inner': '#F2E600',
				'black-core': '#000000'
			}
		});
		const roundTrip: unknown = JSON.parse(JSON.stringify(config));
		expect(isStudioConfiguration(roundTrip, template)).toBe(true);
	});

	it('updates each region independently and allows repeated colors', () => {
		const defaults = createDefaultConfiguration(template);
		for (const { id } of template.regions) {
			const updated = setPaintColor(defaults, template, id, '#ffffff');
			expect(updated.paint).toEqual({ ...defaults.paint, [id]: '#FFFFFF' });
		}
		const updated = setPaintColor(defaults, template, 'outer-border', defaults.paint['black-core']);
		expect(updated.paint['outer-border']).toBe(updated.paint['black-core']);
	});

	it('creates isolated defaults when resetting after edits', () => {
		const original = createDefaultConfiguration(template);
		const edited = setPaintColor(original, template, 'outer-border', '#000000');
		const reset = createDefaultConfiguration(template);
		expect(edited.paint['outer-border']).toBe('#000000');
		expect(original.paint['outer-border']).toBe('#EAC0A8');
		expect(reset).toEqual(original);
		expect(reset.paint).not.toBe(original.paint);
	});

	it('rejects unknown or missing regions and invalid colors', () => {
		const config = createDefaultConfiguration(template);
		const extra = { ...config, paint: { ...config.paint, unknown: '#FFFFFF' } };
		const missing = {
			...config,
			paint: { 'outer-border': '#EAC0A8', 'pink-main': '#E25A9A', 'yellow-inner': '#F2E600' }
		};
		const unknown = { ...missing, paint: { ...missing.paint, unknown: '#FFFFFF' } };
		const invalid = { ...config, paint: { ...config.paint, 'black-core': 'transparent' } };
		for (const candidate of [extra, missing, unknown, invalid, null]) {
			expect(isStudioConfiguration(candidate, template)).toBe(false);
		}
		expect(setPaintColor(config, template, 'unknown', '#000000')).toBe(config);
		expect(setPaintColor(missing, template, 'outer-border', '#000000')).toBe(missing);
		expect(setPaintColor(config, template, 'outer-border', '#xyzxyz')).toBe(config);
	});

	it('rejects mismatched schema and template identity', () => {
		const config = createDefaultConfiguration(template);
		for (const change of [{ schemaVersion: 2 }, { templateId: 'other' }, { templateVersion: 1 }]) {
			expect(isStudioConfiguration({ ...config, ...change }, template)).toBe(false);
		}
	});

	it('handles arbitrary region keys and multiple paths per region', () => {
		const custom: PaintTemplate = {
			...template,
			regions: [{ id: '__proto__', label: 'Accent', defaultColor: '#000000' }],
			paths: [
				{ regionId: '__proto__', d: 'M 0 0 H 1 V 1 Z' },
				{ regionId: '__proto__', d: 'M 2 2 H 3 V 3 Z' }
			]
		};
		const config = createDefaultConfiguration(custom);
		expect(isStudioConfiguration(config, custom)).toBe(true);
		expect(setPaintColor(config, custom, '__proto__', '#FFFFFF').paint['__proto__']).toBe(
			'#FFFFFF'
		);
		expect(setPaintColor(config, custom, 'constructor', '#FFFFFF')).toBe(config);
	});
});

describe('hex colors', () => {
	it.each(['#000000', '#FFFFFF', '#aB123F'])('accepts %s', (color) => {
		expect(isHexColor(color)).toBe(true);
	});
	it.each(['#fff', '#12345678', '123456', '#XY3456', '#123456\n', null, 123456])(
		'rejects %s',
		(color) => {
			expect(isHexColor(color)).toBe(false);
		}
	);
});

it('declares valid defaults and keeps the paint paths in back-to-front order', () => {
	const regionIds = new Set(template.regions.map(({ id }) => id));
	expect(regionIds.size).toBe(template.regions.length);
	expect(template.paths.map(({ regionId }) => regionId)).toEqual([
		'outer-border',
		'pink-main',
		'yellow-inner',
		'black-core'
	]);
	expect(new Set(template.paths.map(({ regionId }) => regionId))).toEqual(regionIds);
	expect(isStudioConfiguration(createDefaultConfiguration(template), template)).toBe(true);
});
