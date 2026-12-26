<script lang="ts">
	import { expenseBn } from '#lib/i18n/expense.bn.ts';
</script>

<svelte:head>
	<title>{expenseBn.placeholder.heading}</title>
</svelte:head>

<main class="expense-placeholder" lang="bn">
	<section class="placeholder-card">
		<span class="placeholder-mark" aria-hidden="true">৳</span>
		<h1>{expenseBn.placeholder.heading}</h1>
		<p>{expenseBn.placeholder.note}</p>
	</section>
</main>

<style>
	.expense-placeholder {
		display: grid;
		place-items: center;
		min-height: calc(100vh - 48px);
		min-height: calc(100dvh - 48px);
		padding: clamp(32px, 8vw, 96px) 24px;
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

	.placeholder-card {
		width: min(100%, 36rem);
		padding: clamp(32px, 6vw, 56px);
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 24px;
		box-shadow: 0 24px 60px color-mix(in srgb, var(--fg) 10%, transparent);
		text-align: center;
	}

	.placeholder-mark {
		display: block;
		margin-bottom: 8px;
		color: var(--accent);
		font-family: var(--font-display);
		font-size: clamp(3.5rem, 10vw, 5.5rem);
		font-weight: 700;
		line-height: 1;
	}

	h1 {
		margin: 0 0 12px;
		color: var(--fg);
		font-family: var(--font-body);
		font-size: clamp(2.25rem, 6vw, 3.75rem);
		font-weight: 700;
		line-height: 1.25;
	}

	p {
		margin: 0;
		color: var(--muted);
		font-size: clamp(1rem, 2.5vw, 1.18rem);
		line-height: 1.8;
	}
</style>
