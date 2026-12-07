import { describe, expect, it } from 'vitest';
import { attireCategories } from './attire';
import { palette } from './palette';
import { classic3 as template } from '../templates/classic-3';
import {
	createDefaultConfiguration,
	isHexColor,
	isStudioConfiguration,
	randomizeConfiguration,
	setAttireColors,
	setPaintColor,
	setPaintOutline
} from './configuration';
import type { PaintTemplate } from './models';

describe('studio configuration', () => {
	it('creates deterministic, serializable defaults', () => {
		const config = createDefaultConfiguration(template);
		expect(config).toEqual({
			schemaVersion: 2,
			templateId: 'classic-3',
			templateVersion: 2,
			outline: { color: '#17171B', size: 5 },
			paint: {
				'outer-border': '#FF831D',
				'pink-main': '#FF319F',
				'yellow-inner': '#A4EF20',
				'black-core': '#17171B'
			},
			attire: {
				trunks: ['#FF319F'],
				armbands: ['#A4EF20'],
				wristbands: ['#FFE52B'],
				tassels: ['#25D6E7'],
				kneepads: []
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
			const updated = setAttireColors(defaults, template, id, ['#ffffff', '#123ABC']);
			expect(updated.attire).toEqual({ ...defaults.attire, [id]: ['#FFFFFF', '#123ABC'] });
			expect(updated.paint).toBe(defaults.paint);
		}
		expect(setAttireColors(defaults, template, 'trunks', ['invalid'])).toBe(defaults);
	});

	it('keeps attire colors in order and allows all swatches to be removed', () => {
		const defaults = createDefaultConfiguration(template);
		const added = setAttireColors(defaults, template, 'tassels', ['#25D6E7', '#FFFFFF', '#000000']);
		const removed = setAttireColors(added, template, 'tassels', ['#25D6E7', '#000000']);
		const empty = setAttireColors(removed, template, 'tassels', []);
		expect(added.attire.tassels).toEqual(['#25D6E7', '#FFFFFF', '#000000']);
		expect(removed.attire.tassels).toEqual(['#25D6E7', '#000000']);
		expect(empty.attire.tassels).toEqual([]);
		expect(isStudioConfiguration(empty, template)).toBe(true);
	});

	it('rejects incomplete attire and invalid attire colors', () => {
		const config = createDefaultConfiguration(template);
		const { paint, schemaVersion, templateId, templateVersion } = config;
		for (const attire of [
			undefined,
			{ trunks: ['#000000'] },
			{ ...config.attire, boots: '#000000' },
			{ ...config.attire, tassels: '#25D6E7' },
			{ ...config.attire, tassels: ['#25D6E7', 'invalid'] },
			{ ...config.attire, tassels: Array(1) }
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
		const edited = setAttireColors(painted, template, 'trunks', ['#123456', '#123456']);
		const reset = createDefaultConfiguration(template);
		expect(edited.paint['outer-border']).toBe('#000000');
		expect(original.paint['outer-border']).toBe('#FF831D');
		expect(reset).toEqual(original);
		expect(reset.paint).not.toBe(original.paint);
		expect(edited.attire.trunks).toEqual(['#123456', '#123456']);
		expect(original.attire.trunks).toEqual(['#FF319F']);
		expect(reset.attire.trunks).not.toBe(original.attire.trunks);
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
		for (const change of [{ schemaVersion: 1 }, { templateId: 'other' }, { templateVersion: 1 }]) {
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

describe('face paint outline', () => {
	it('adds an outline to an existing schema 2 configuration independently of paint and attire', () => {
		const previous = createDefaultConfiguration(template);
		delete previous.outline;
		expect(isStudioConfiguration(previous, template)).toBe(true);
		const updated = setPaintOutline(previous, template, { color: '#aabbcc', size: 5 });
		expect(updated.outline).toEqual({ color: '#AABBCC', size: 5 });
		expect(updated.paint).toBe(previous.paint);
		expect(updated.attire).toBe(previous.attire);
		expect(isStudioConfiguration(updated, template)).toBe(true);
		expect(createDefaultConfiguration(template).outline).toEqual({ color: '#17171B', size: 5 });
	});

	it.each([-1, 0.5, 6, Infinity, NaN])('rejects outline size %s', (size) => {
		const config = createDefaultConfiguration(template);
		const outline = { color: '#FFFFFF', size };
		expect(isStudioConfiguration({ ...config, outline }, template)).toBe(false);
		expect(setPaintOutline(config, template, outline)).toBe(config);
	});

	it('rejects invalid outline colors', () => {
		const config = createDefaultConfiguration(template);
		const outline = { color: 'red', size: 2 };
		expect(isStudioConfiguration({ ...config, outline }, template)).toBe(false);
		expect(setPaintOutline(config, template, outline)).toBe(config);
	});

	it('randomizes the enabled outline color while preserving its chosen size', () => {
		const defaults = createDefaultConfiguration(template);
		const edited = setPaintOutline(defaults, template, { color: '#FFFFFF', size: 4 });
		expect(randomizeConfiguration(template, edited, () => 0).outline).toEqual({
			color: palette.lime.color,
			size: 4
		});
		expect(randomizeConfiguration(template, defaults, () => 0).outline).toEqual({
			color: palette.lime.color,
			size: 5
		});
		const disabled = setPaintOutline(defaults, template, { color: '#FFFFFF', size: 0 });
		expect(randomizeConfiguration(template, disabled, () => 0).outline).toEqual(disabled.outline);
	});
});

describe('randomization', () => {
	it('draws one palette color per paint region and existing swatch', () => {
		const paletteSize = Object.keys(palette).length;
		const draws = [0, 1, 2, 3, 4, 5, 10, 11, 8].map((index) => (index + 0.5) / paletteSize);
		const defaults = createDefaultConfiguration(template);
		const added = setAttireColors(defaults, template, 'tassels', ['#123456', '#FFFFFF']);
		const edited = setAttireColors(added, template, 'armbands', []);
		const config = randomizeConfiguration(template, edited, () => draws.shift() ?? NaN);

		expect(draws).toHaveLength(0);
		expect(config.outline).toEqual({ color: palette.white.color, size: 5 });
		expect(config.paint).toEqual({
			'outer-border': palette.lime.color,
			'pink-main': palette.pink.color,
			'yellow-inner': palette.yellow.color,
			'black-core': palette.orange.color
		});
		expect(config.attire).toEqual({
			trunks: [palette.red.color],
			armbands: [],
			wristbands: [palette.blue.color],
			tassels: [palette.mint.color, palette.peach.color],
			kneepads: []
		});
		expect(isStudioConfiguration(config, template)).toBe(true);
	});

	it('randomizes each existing kneepad swatch and resets to an empty category', () => {
		const defaults = createDefaultConfiguration(template);
		const edited = setAttireColors(defaults, template, 'kneepads', ['#FFFFFF', '#000000']);
		const randomized = randomizeConfiguration(template, edited, () => 0);
		expect(randomized.attire.kneepads).toEqual([palette.lime.color, palette.lime.color]);
		expect(createDefaultConfiguration(template).attire.kneepads).toEqual([]);
	});

	it('allows the same random color across paint and attire', () => {
		const config = randomizeConfiguration(template, createDefaultConfiguration(template), () => 0);
		expect(
			new Set([...Object.values(config.paint), ...Object.values(config.attire).flat()])
		).toEqual(new Set([palette.lime.color]));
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
