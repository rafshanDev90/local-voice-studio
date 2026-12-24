import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter()
		})
	],
	server: {
		host: '127.0.0.1',
		port: 5173,
		proxy: {
			'/api': 'http://127.0.0.1:8080'
		}
	}
});
