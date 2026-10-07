import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	server: { fs: { allow: ['css', 'src', 'docs/src', '.svelte-kit', 'node_modules'] } }
});
