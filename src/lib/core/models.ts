import type { AttireCategory } from './attire';

export type HexColor = string;

export type PaintRegion = {
	id: string;
	label: string;
	defaultColor: HexColor;
};

export type PaintPath = {
	regionId: string;
	d: string;
	fillRule?: 'nonzero' | 'evenodd';
};

export type PaintTemplate = {
	id: string;
	label: string;
	version: number;
	viewBox: string;
	paintClip?: string;
	outlineRegionId?: string;
	regions: readonly PaintRegion[];
	paths: readonly PaintPath[];
};

export type PaintColors = Readonly<Record<string, HexColor>>;

export type AttireColors = Readonly<Record<AttireCategory, readonly HexColor[]>>;

export type PaintOutline = Readonly<{ color: HexColor; size: number }>;

export type StudioConfiguration = {
	schemaVersion: 2;
	templateId: string;
	templateVersion: number;
	paint: PaintColors;
	outline?: PaintOutline;
	attire: AttireColors;
};
