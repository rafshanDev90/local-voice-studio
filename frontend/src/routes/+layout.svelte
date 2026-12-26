<script lang="ts">
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import { expenseBn } from '#lib/i18n/expense.bn.ts';
	import type { LayoutProps } from './$types';
	import '../app.css';

	let { children }: LayoutProps = $props();

	const isVoice = $derived(page.url.pathname === '/');
	const isExpense = $derived(page.url.pathname.startsWith('/expense'));
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<nav class="top-nav">
	<a
		class={['nav-tab', { active: isVoice }]}
		href="/"
		aria-current={isVoice ? 'page' : undefined}
		lang="bn"
	>
		{expenseBn.nav.voice}
	</a>
	<a
		class={['nav-tab', { active: isExpense }]}
		href="/expense"
		aria-current={isExpense ? 'page' : undefined}
		lang="bn"
	>
		{expenseBn.nav.expense}
	</a>
</nav>

{@render children()}

<style>
	.top-nav {
		position: relative;
		z-index: 100;
		display: flex;
		align-items: stretch;
		gap: 4px;
		height: 48px;
		padding: 0 clamp(16px, 4vw, 64px);
		background: var(--bg);
		border-bottom: 1px solid var(--line);
		color: var(--fg);
	}

	.nav-tab {
		display: inline-flex;
		align-items: center;
		padding: 0 14px;
		border-bottom: 3px solid transparent;
		color: var(--muted);
		font-size: 15px;
		font-weight: 700;
		letter-spacing: 0.01em;
		text-decoration: none;
		transition:
			color 0.18s ease,
			border-color 0.18s ease;
	}

	.nav-tab:hover {
		color: var(--fg);
	}

	.nav-tab.active {
		border-bottom-color: var(--accent);
		color: var(--fg);
	}

	.nav-tab:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: -4px;
		border-radius: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		.nav-tab {
			transition: none;
		}
	}
</style>
