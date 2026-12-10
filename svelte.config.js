import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter({ fallback: undefined }),
		files: {
			appTemplate: 'docs/src/app.html',
			assets: 'docs/static',
			lib: 'docs/src/lib',
			routes: 'docs/src/routes'
		},
		paths: { base: process.env.BASE_PATH ?? '', relative: true }
	}
};

export default config;
