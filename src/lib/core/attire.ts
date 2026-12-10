import { palette } from './palette';

export const attireCategories = [
	{ id: 'trunks', label: 'Trunks', defaultColor: palette.pink.color },
	{ id: 'wristbands', label: 'Wristbands', defaultColor: palette.yellow.color },
	{ id: 'tassels', label: 'Tassels', defaultColor: palette.cyan.color },
	{ id: 'kneepads', label: 'Kneepads', defaultColor: palette.black.color }
] as const;

export type AttireCategory = (typeof attireCategories)[number]['id'];
