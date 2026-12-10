import { json } from '@sveltejs/kit';
import { researchEnabled } from '#lib/research/mode.js';
import { gallerySnapshot } from '#lib/research/server.js';

export const prerender = true;

export async function GET() {
	return json(researchEnabled ? [] : await gallerySnapshot(process.cwd()));
}
