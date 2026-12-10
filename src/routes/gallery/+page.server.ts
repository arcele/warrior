import { resolve } from '$app/paths';
import { researchEnabled } from '#lib/research/mode.js';
import type { GalleryEvent } from '#lib/research/collection.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch }) => {
	if (researchEnabled) return { gallery: [] };
	const response = await fetch(resolve('/gallery-data.json'));
	if (!response.ok) throw new Error('Could not load the public gallery.');
	return { gallery: (await response.json()) as GalleryEvent[] };
};
