<script lang="ts">
	import { onMount } from 'svelte';
	import { errorMessage, errorMessageForCode, fetchHealth } from '#lib/api/expense.ts';
	import { formatBengaliMonthYear } from '#lib/format.ts';
	import { expenseBn } from '#lib/i18n/expense.bn.ts';
	import Toast from '#lib/shared/Toast.svelte';
	import { showToast } from '#lib/shared/toast.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const monthYear = formatBengaliMonthYear(new Date());
	const HEALTH_POLL_MS = 30_000;

	let healthy = $state(true);
	let checking = $state(false);
	let mounted = false;
	let requestSeq = 0;
	let intervalId: ReturnType<typeof setInterval> | undefined;

	async function checkHealth(announceFailure = false): Promise<void> {
		const requestId = ++requestSeq;
		checking = true;

		try {
			const health = await fetchHealth();
			if (!mounted || requestId !== requestSeq) return;

			const ok = health.status === 'ok' && health.db === true;
			healthy = ok;

			if (!ok && announceFailure) {
				showToast(errorMessageForCode('unknown'), { tone: 'error' });
			}
		} catch (error) {
			if (!mounted || requestId !== requestSeq) return;
			healthy = false;

			if (announceFailure) {
				showToast(errorMessage(error), { tone: 'error' });
			}
		} finally {
			if (mounted && requestId === requestSeq) {
				checking = false;
			}
		}
	}

	onMount(() => {
		mounted = true;
		document.body.dataset.theme = 'student-life';
		void checkHealth();
		intervalId = setInterval(() => void checkHealth(), HEALTH_POLL_MS);

		return () => {
			mounted = false;
			if (intervalId !== undefined) {
				clearInterval(intervalId);
			}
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

	{#if !healthy}
		<div class="expense-inner health-banner-wrap">
			<div class="health-banner" role="alert">
				<span class="health-banner-dot" aria-hidden="true"></span>
				<p>{expenseBn.health.disconnected}</p>
				<button
					type="button"
					class="health-retry"
					onclick={() => void checkHealth(true)}
					disabled={checking}
				>
					{checking ? expenseBn.health.checking : expenseBn.health.retry}
				</button>
			</div>
		</div>
	{/if}

	<div class="expense-content expense-inner">
		{@render children()}
	</div>
</main>

<Toast dismissLabel={expenseBn.toast.dismiss} />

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

	.health-banner-wrap {
		margin-bottom: clamp(24px, 4vw, 36px);
	}

	.health-banner {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 14px 16px;
		background: var(--panel);
		border: 1px solid var(--danger);
		border-radius: 14px;
		box-shadow: 0 12px 32px color-mix(in srgb, var(--fg) 8%, transparent);
	}

	.health-banner-dot {
		flex: none;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--danger);
	}

	.health-banner p {
		flex: 1;
		min-width: 0;
		margin: 0;
		color: var(--fg);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.5;
	}

	.health-retry {
		flex: none;
		min-height: 38px;
		padding: 0 14px;
		background: transparent;
		border: 1px solid var(--accent);
		border-radius: 10px;
		color: var(--fg);
		font-size: 0.92rem;
		font-weight: 700;
		cursor: pointer;
	}

	.health-retry:hover:not(:disabled) {
		background: color-mix(in srgb, var(--accent) 16%, transparent);
	}

	.health-retry:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.health-retry:disabled {
		opacity: 0.6;
		cursor: wait;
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

	@media (max-width: 420px) {
		.health-banner {
			flex-wrap: wrap;
		}

		.health-banner p {
			flex-basis: calc(100% - 22px);
		}

		.health-retry {
			width: 100%;
		}
	}
</style>
