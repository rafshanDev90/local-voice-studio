<script lang="ts">
	import { onMount } from 'svelte';
	import { formatBengaliMonthYear } from '#lib/format.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const monthYear = formatBengaliMonthYear(new Date());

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

<main class="expense-shell">
	<header class="expense-header expense-inner">
		<h1>{monthYear}</h1>
	</header>

	<div class="expense-content expense-inner">
		{@render children()}
	</div>
</main>

<style>
	.expense-shell {
		min-height: calc(100vh - 48px);
		min-height: calc(100dvh - 48px);
		padding: clamp(28px, 5vw, 56px) clamp(20px, 5vw, 48px) clamp(56px, 8vw, 96px);
		background:
			radial-gradient(
				circle at 50% 0%,
				color-mix(in srgb, var(--accent) 18%, transparent),
				transparent 32rem
			),
			var(--bg);
		color: var(--fg);
		font-family: var(--font-body);
	}

	.expense-inner {
		width: 100%;
		max-width: 45rem;
		margin-inline: auto;
	}

	.expense-header {
		margin-bottom: clamp(28px, 5vw, 48px);
		padding-bottom: clamp(20px, 3vw, 28px);
		border-bottom: 1px solid var(--line);
	}

	.expense-header h1 {
		margin: 0;
		color: var(--fg);
		font-family: var(--font-display);
		font-size: clamp(2.5rem, 7vw, 5rem);
		font-weight: 700;
		line-height: 1.15;
		letter-spacing: -0.01em;
		overflow-wrap: break-word;
	}

	.expense-content {
		display: grid;
		gap: clamp(24px, 4vw, 40px);
	}

	@media (min-width: 768px) {
		.expense-inner {
			max-width: 60rem;
		}
	}
</style>
