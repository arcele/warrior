import { attireCategories, type AttireCategory } from './attire';
import type {
	AttireColors,
	HexColor,
	PaintOutline,
	PaintTemplate,
	StudioConfiguration
} from './models';
import { palette } from './palette';

const attireIds = attireCategories.map(({ id }) => id);
const paletteColors = Object.values(palette).map(({ color }) => color);

export const maxOutlineSize = 5;
export const defaultOutline: PaintOutline = Object.freeze({
	color: '#17171B',
	size: maxOutlineSize
});

export function isHexColor(value: unknown): value is HexColor {
	return typeof value === 'string' && value.length === 7 && /^#[0-9a-f]{6}$/i.test(value);
}

function isPaintOutline(value: unknown): value is PaintOutline {
	return (
		!!value &&
		typeof value === 'object' &&
		'color' in value &&
		isHexColor(value.color) &&
		'size' in value &&
		typeof value.size === 'number' &&
		Number.isInteger(value.size) &&
		value.size >= 0 &&
		value.size <= maxOutlineSize
	);
}

export function createAttireColors(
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
		attire: createAttireColors(({ id, defaultColor }) => (id === 'kneepads' ? [] : [defaultColor])),
		...(template.outlineRegionId && { outline: { ...defaultOutline } })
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
		hasColors(value.attire, attireIds, isColorList) &&
		(!('outline' in value) || value.outline === undefined || isPaintOutline(value.outline))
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

export function setPaintOutline(
	configuration: StudioConfiguration,
	template: PaintTemplate,
	outline: PaintOutline
): StudioConfiguration {
	if (
		!template.outlineRegionId ||
		!isStudioConfiguration(configuration, template) ||
		!isPaintOutline(outline)
	) {
		return configuration;
	}

	return {
		...configuration,
		outline: { color: outline.color.toUpperCase(), size: outline.size }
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

	const randomized: StudioConfiguration = {
		...configuration,
		paint: Object.fromEntries(template.regions.map(({ id }) => [id, pickColor()])),
		attire: createAttireColors(({ id }) => configuration.attire[id].map(pickColor))
	};
	const { outline } = configuration;
	if (template.outlineRegionId && outline && outline.size > 0) {
		randomized.outline = { ...outline, color: pickColor() };
	}
	return randomized;
}
