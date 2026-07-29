import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter({ fallback: undefined }),
		files: {
			appTemplate: 'docs/src/app.html',
			lib: 'docs/src/lib',
			routes: 'docs/src/routes'
		},
		paths: { relative: true }
	}
};

export default config;
