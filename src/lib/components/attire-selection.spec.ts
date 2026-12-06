import { describe, expect, it } from 'vitest';
import { createDefaultConfiguration } from '../core/configuration';
import { classic3 } from '../templates/classic-3';
import { resolveAttireSelection } from './attire-selection';

const { attire } = createDefaultConfiguration(classic3);

describe('attire swatch selection', () => {
	it('starts with the first swatch in the first nonempty category', () => {
		expect(resolveAttireSelection(attire, undefined)).toEqual({ category: 'trunks', index: 0 });
		expect(resolveAttireSelection({ ...attire, trunks: [] }, undefined)).toEqual({
			category: 'armbands',
			index: 0
		});
	});

	it('preserves the selection by index when swatches repeat or a later one moves into its slot', () => {
		expect(
			resolveAttireSelection(
				{ ...attire, tassels: ['#FFFFFF', '#FFFFFF'] },
				{ category: 'tassels', index: 1 }
			)
		).toEqual({ category: 'tassels', index: 1 });
	});

	it('falls back to the previous swatch when removal or reset shortens a list', () => {
		expect(resolveAttireSelection(attire, { category: 'tassels', index: 2 })).toEqual({
			category: 'tassels',
			index: 0
		});
	});

	it('selects another category if available, and clears the selection when all are empty', () => {
		const selected = { category: 'trunks', index: 0 } as const;
		expect(resolveAttireSelection({ ...attire, trunks: [] }, selected)).toEqual({
			category: 'armbands',
			index: 0
		});
		expect(
			resolveAttireSelection(
				{ trunks: [], armbands: [], wristbands: [], tassels: [], kneepads: [] },
				selected
			)
		).toBeUndefined();
	});
});
