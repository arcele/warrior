// Reuse Vite's existing TypeScript resolver; no new runner or runtime dependency.
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
let server;
try {
	server = await createServer({
		root,
		configFile: false,
		optimizeDeps: { noDiscovery: true, include: [] },
		server: { middlewareMode: true, watch: null, hmr: false, ws: false },
		appType: 'custom'
	});
	const { runArchiveCli } =
		/** @type {{ runArchiveCli: (args: string[], root: string) => Promise<string> }} */ (
			await server.ssrLoadModule('/src/lib/archive/cli.ts')
		);
	console.log(await runArchiveCli(process.argv.slice(2), root));
} catch (error) {
	console.error(error instanceof Error ? error.message : String(error));
	process.exitCode = 1;
} finally {
	await server?.close();
}
