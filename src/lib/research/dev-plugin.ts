import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ViteDevServer } from 'vite';
import { isLoopback } from './flags';
import { privateImage, researchSnapshot, saveResearch } from './server';
import { readArchive } from '../archive/files';
import { scopedReferences } from './collection';
import { templates } from '../templates';

export const maxResearchRequestBytes = 256 * 1024;
export function permittedLocalRequest(request: IncomingMessage, write: boolean) {
	if (!isLoopback(request.socket.remoteAddress) || !isLoopback(request.socket.localAddress))
		return false;
	try {
		const host = new URL(`http://${request.headers.host ?? ''}`);
		if (
			!['localhost', '127.0.0.1', '[::1]'].includes(host.hostname) ||
			host.username ||
			host.password ||
			host.pathname !== '/'
		)
			return false;
		const origin = request.headers.origin;
		if (write && !origin) return false;
		if (origin && origin !== host.origin) return false;
		return (
			!request.headers['sec-fetch-site'] ||
			['same-origin', 'none'].includes(String(request.headers['sec-fetch-site']))
		);
	} catch {
		return false;
	}
}
async function jsonBody(request: IncomingMessage): Promise<unknown> {
	if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers['content-type'] ?? ''))
		throw new Error('Expected application/json.');
	if (Number(request.headers['content-length']) > maxResearchRequestBytes)
		throw new Error('Request exceeds 256 KB.');
	const buffers: Buffer[] = [];
	let length = 0;
	for await (const chunk of request) {
		const buffer: Buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
		length += buffer.length;
		if (length > maxResearchRequestBytes) throw new Error('Request exceeds 256 KB.');
		buffers.push(buffer);
	}
	try {
		return JSON.parse(Buffer.concat(buffers).toString('utf8')) as unknown;
	} catch {
		throw new Error('Invalid JSON request.');
	}
}
function json(response: ServerResponse, status: number, value: unknown) {
	response.writeHead(status, {
		'Content-Type': 'application/json',
		'Cache-Control': 'no-store',
		'X-Content-Type-Options': 'nosniff'
	});
	response.end(JSON.stringify(value));
}
export function installResearchMiddleware(server: ViteDevServer) {
	const root = server.config.root;
	const base = server.config.base.replace(/\/$/, '');
	server.middlewares.use((request, response, next) => {
		const pathname = (request.url ?? '').split('?')[0];
		if (!pathname.startsWith(`${base}/__research/`)) return next();
		void (async () => {
			const write = request.method === 'POST';
			if (!permittedLocalRequest(request, write))
				return json(response, 403, {
					error: 'Research access requires same-origin loopback development.'
				});
			const url = new URL(request.url ?? '/', `http://${request.headers.host}`);
			if (request.method === 'GET' && pathname === `${base}/__research/archive`)
				return json(response, 200, await researchSnapshot(root, true, base));
			if (request.method === 'POST' && pathname === `${base}/__research/save`)
				return json(response, 200, await saveResearch(root, await jsonBody(request), base));
			if (request.method === 'GET' && pathname === `${base}/__research/image`) {
				const key = url.searchParams.get('key');
				const parts = key?.split('/');
				if (parts?.length !== 5)
					return json(response, 404, { error: 'Private reference not found.' });
				const records = await readArchive(root, Object.values(templates));
				const event = records.find(({ event }) => event.id === parts[0])?.event;
				const reference =
					event && scopedReferences(event).find((entry) => entry.key === key)?.reference;
				if (!reference?.localImagePath)
					return json(response, 404, { error: 'Private reference not found.' });
				const image = await privateImage(root, reference.localImagePath);
				response.writeHead(200, {
					'Content-Type': image.type,
					'Cache-Control': 'no-store',
					'X-Content-Type-Options': 'nosniff',
					'Cross-Origin-Resource-Policy': 'same-origin'
				});
				response.end(image.bytes);
				return;
			}
			json(response, 404, { error: 'Unknown research action.' });
		})().catch((error: unknown) => {
			const message = error instanceof Error ? error.message : 'Research request failed.';
			json(response, /stale|changed during|already being edited/i.test(message) ? 409 : 400, {
				error: message
			});
		});
	});
}
