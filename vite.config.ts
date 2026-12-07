import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import { localWritesEnabled } from './src/lib/research/flags.ts';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig(({ command, mode, isPreview }) => {
	const environment = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
	const local = localWritesEnabled({
		command,
		preview: isPreview,
		research: environment.VITE_RESEARCH_MODE,
		local: environment.WARRIOR_LOCAL_RESEARCH
	});
	return {
		define: { 'import.meta.env.WARRIOR_LOCAL_RESEARCH': JSON.stringify(local) },
		server: {
			...(local ? { host: '127.0.0.1' } : {}),
			fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/data/archive/**'] }
		},
		plugins: [
			{
				name: 'warrior-local-research',
				apply: 'serve',
				async configureServer(server) {
					if (!local) return;
					const module = (await server.ssrLoadModule('/src/lib/research/dev-plugin.ts')) as {
						installResearchMiddleware: (server: import('vite').ViteDevServer) => void;
					};
					module.installResearchMiddleware(server);
				}
			},
			sveltekit({
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter()
			})
		],
		test: {
			expect: { requireAssertions: true },
			projects: [
				{
					extends: './vite.config.ts',
					test: {
						name: 'server',
						environment: 'node',
						include: ['src/**/*.{test,spec}.{js,ts}'],
						exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
					}
				}
			]
		}
	};
});
