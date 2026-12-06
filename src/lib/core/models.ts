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
	regions: readonly PaintRegion[];
	paths: readonly PaintPath[];
};

export type PaintColors = Readonly<Record<string, HexColor>>;

export type AttireColors = Readonly<Record<AttireCategory, HexColor>>;

export type StudioConfiguration = {
	schemaVersion: 1;
	templateId: string;
	templateVersion: number;
	paint: PaintColors;
	attire: AttireColors;
};
