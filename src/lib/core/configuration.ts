import { attireCategories, type AttireCategory } from './attire';
import type { AttireColors, HexColor, PaintTemplate, StudioConfiguration } from './models';
import { palette } from './palette';

const attireIds = attireCategories.map(({ id }) => id);
const paletteColors = Object.values(palette).map(({ color }) => color);

export function isHexColor(value: unknown): value is HexColor {
	return typeof value === 'string' && value.length === 7 && /^#[0-9a-f]{6}$/i.test(value);
}

function createAttireColors(
	getColor: (category: (typeof attireCategories)[number]) => readonly HexColor[]
): AttireColors {
	return Object.fromEntries(
		attireCategories.map((category) => [category.id, getColor(category)])
	) as AttireColors;
}

export function createDefaultConfiguration(template: PaintTemplate): StudioConfiguration {
	return {
		schemaVersion: 2,
		templateId: template.id,
		templateVersion: template.version,
		paint: Object.fromEntries(template.regions.map(({ id, defaultColor }) => [id, defaultColor])),
		attire: createAttireColors(({ defaultColor }) => [defaultColor])
	};
}

function isColorList(value: unknown): value is readonly HexColor[] {
	return Array.isArray(value) && Array.from(value).every(isHexColor);
}

function hasColors(
	value: unknown,
	ids: readonly string[],
	isValid: (color: unknown) => boolean = isHexColor
): boolean {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return false;

	const colors = value as Record<string, unknown>;
	return (
		Object.keys(colors).length === ids.length &&
		ids.every((id) => Object.hasOwn(colors, id) && isValid(colors[id]))
	);
}

export function isStudioConfiguration(
	value: unknown,
	template: PaintTemplate
): value is StudioConfiguration {
	return (
		!!value &&
		typeof value === 'object' &&
		'schemaVersion' in value &&
		value.schemaVersion === 2 &&
		'templateId' in value &&
		value.templateId === template.id &&
		'templateVersion' in value &&
		value.templateVersion === template.version &&
		'paint' in value &&
		hasColors(
			value.paint,
			template.regions.map(({ id }) => id)
		) &&
		'attire' in value &&
		hasColors(value.attire, attireIds, isColorList)
	);
}

export function setPaintColor(
	configuration: StudioConfiguration,
	template: PaintTemplate,
	regionId: string,
	color: HexColor
): StudioConfiguration {
	if (
		!isStudioConfiguration(configuration, template) ||
		!Object.hasOwn(configuration.paint, regionId) ||
		!isHexColor(color)
	) {
		return configuration;
	}

	return {
		...configuration,
		paint: { ...configuration.paint, [regionId]: color.toUpperCase() }
	};
}

export function setAttireColors(
	configuration: StudioConfiguration,
	template: PaintTemplate,
	category: AttireCategory,
	colors: readonly HexColor[]
): StudioConfiguration {
	if (
		!isStudioConfiguration(configuration, template) ||
		!Object.hasOwn(configuration.attire, category) ||
		!isColorList(colors)
	) {
		return configuration;
	}

	return {
		...configuration,
		attire: { ...configuration.attire, [category]: colors.map((color) => color.toUpperCase()) }
	};
}

// The injected source follows Math.random and returns values in [0, 1).
export function randomizeConfiguration(
	template: PaintTemplate,
	configuration: StudioConfiguration,
	random: () => number = Math.random
): StudioConfiguration {
	const pickColor = () => paletteColors[Math.floor(random() * paletteColors.length)];

	return {
		...configuration,
		paint: Object.fromEntries(template.regions.map(({ id }) => [id, pickColor()])),
		attire: createAttireColors(({ id }) => configuration.attire[id].map(pickColor))
	};
}
