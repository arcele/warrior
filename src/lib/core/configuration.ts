import type { PaintTemplate, StudioConfiguration } from './models';

export function isHexColor(value: unknown): value is string {
	return typeof value === 'string' && value.length === 7 && /^#[0-9a-f]{6}$/i.test(value);
}

export function createDefaultConfiguration(template: PaintTemplate): StudioConfiguration {
	return {
		schemaVersion: 1,
		templateId: template.id,
		templateVersion: template.version,
		paint: Object.fromEntries(template.regions.map(({ id, defaultColor }) => [id, defaultColor]))
	};
}

export function isStudioConfiguration(
	value: unknown,
	template: PaintTemplate
): value is StudioConfiguration {
	if (
		!value ||
		typeof value !== 'object' ||
		!('schemaVersion' in value) ||
		value.schemaVersion !== 1 ||
		!('templateId' in value) ||
		value.templateId !== template.id ||
		!('templateVersion' in value) ||
		value.templateVersion !== template.version ||
		!('paint' in value) ||
		!value.paint ||
		typeof value.paint !== 'object' ||
		Array.isArray(value.paint)
	) {
		return false;
	}

	const paint = value.paint as Record<string, unknown>;
	return (
		Object.keys(paint).length === template.regions.length &&
		template.regions.every(({ id }) => Object.hasOwn(paint, id) && isHexColor(paint[id]))
	);
}

export function setPaintColor(
	configuration: StudioConfiguration,
	template: PaintTemplate,
	regionId: string,
	color: string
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
