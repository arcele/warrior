import { describe, expect, it } from 'vitest';
import { attireCategories } from './attire';
import { palette } from './palette';
import { classic3 as template } from '../templates/classic-3';
import {
	createDefaultConfiguration,
	isHexColor,
	isStudioConfiguration,
	randomizeConfiguration,
	setAttireColor,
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
			},
			attire: {
				trunks: '#FF319F',
				armbands: '#A4EF20',
				wristbands: '#FFE52B',
				tassels: '#25D6E7'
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
			expect(updated.attire).toBe(defaults.attire);
		}
		const updated = setPaintColor(defaults, template, 'outer-border', defaults.paint['black-core']);
		expect(updated.paint['outer-border']).toBe(updated.paint['black-core']);
	});

	it('updates each attire category independently of the paint', () => {
		const defaults = createDefaultConfiguration(template);
		for (const { id } of attireCategories) {
			const updated = setAttireColor(defaults, template, id, '#ffffff');
			expect(updated.attire).toEqual({ ...defaults.attire, [id]: '#FFFFFF' });
			expect(updated.paint).toBe(defaults.paint);
		}
		expect(setAttireColor(defaults, template, 'trunks', 'invalid')).toBe(defaults);
	});

	it('rejects incomplete attire and invalid attire colors', () => {
		const config = createDefaultConfiguration(template);
		const { paint, schemaVersion, templateId, templateVersion } = config;
		for (const attire of [
			undefined,
			{ trunks: '#000000' },
			{ ...config.attire, boots: '#000000' },
			{ ...config.attire, tassels: 'invalid' }
		]) {
			expect(
				isStudioConfiguration(
					{ paint, schemaVersion, templateId, templateVersion, attire },
					template
				)
			).toBe(false);
		}
	});

	it('creates isolated defaults when resetting after edits', () => {
		const original = createDefaultConfiguration(template);
		const painted = setPaintColor(original, template, 'outer-border', '#000000');
		const edited = setAttireColor(painted, template, 'trunks', '#123456');
		const reset = createDefaultConfiguration(template);
		expect(edited.paint['outer-border']).toBe('#000000');
		expect(original.paint['outer-border']).toBe('#EAC0A8');
		expect(reset).toEqual(original);
		expect(reset.paint).not.toBe(original.paint);
		expect(edited.attire.trunks).toBe('#123456');
		expect(original.attire.trunks).toBe('#FF319F');
		expect(reset.attire).not.toBe(original.attire);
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

describe('randomization', () => {
	it('draws one palette color per paint region and attire category', () => {
		const draws = [0, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.99];
		const config = randomizeConfiguration(template, () => draws.shift() ?? NaN);

		expect(draws).toHaveLength(0);
		expect(config.paint).toEqual({
			'outer-border': palette.lime.color,
			'pink-main': palette.pink.color,
			'yellow-inner': palette.yellow.color,
			'black-core': palette.orange.color
		});
		expect(config.attire).toEqual({
			trunks: palette.red.color,
			armbands: palette.blue.color,
			wristbands: palette.cyan.color,
			tassels: palette.black.color
		});
		expect(isStudioConfiguration(config, template)).toBe(true);
	});

	it('allows the same random color across paint and attire', () => {
		const config = randomizeConfiguration(template, () => 0);
		expect(new Set([...Object.values(config.paint), ...Object.values(config.attire)])).toEqual(
			new Set([palette.lime.color])
		);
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
