import { attireCategories, type AttireCategory } from '../core/attire';
import type { AttireColors } from '../core/models';

export type AttireSelection = { category: AttireCategory; index: number };

export function resolveAttireSelection(
	attire: AttireColors,
	selection: AttireSelection | undefined
): AttireSelection | undefined {
	if (selection && attire[selection.category].length > 0) {
		return {
			category: selection.category,
			index: Math.min(selection.index, attire[selection.category].length - 1)
		};
	}

	const first = attireCategories.find(({ id }) => attire[id].length > 0);
	return first && { category: first.id, index: 0 };
}
