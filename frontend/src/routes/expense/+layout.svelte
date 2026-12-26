<script lang="ts">
	import { onMount } from 'svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	onMount(() => {
		document.body.dataset.theme = 'student-life';

		return () => {
			document.body.dataset.theme = 'karasuno';
		};
	});
</script>

<svelte:head>
	<link
		rel="preload"
		href="/fonts/hind-siliguri-400-bengali.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
	<link
		rel="preload"
		href="/fonts/hind-siliguri-400-latin.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
	<link
		rel="preload"
		href="/fonts/hind-siliguri-700-bengali.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
	<link
		rel="preload"
		href="/fonts/atma-700-bengali.woff2"
		as="font"
		type="font/woff2"
		crossorigin="anonymous"
	/>
</svelte:head>

{@render children()}
