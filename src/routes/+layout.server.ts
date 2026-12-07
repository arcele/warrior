import { researchEnabled } from '#lib/research/mode.js';
import { gallerySnapshot, researchSnapshot } from '#lib/research/server.js';
import type { ResearchSnapshot } from '#lib/research/collection.js';

export async function load() {
	const archive: ResearchSnapshot = researchEnabled
		? await researchSnapshot(process.cwd())
		: { events: [], revisions: {}, images: {}, writable: false, redacted: true };
	return { archive, gallery: researchEnabled ? [] : await gallerySnapshot(process.cwd()) };
}
