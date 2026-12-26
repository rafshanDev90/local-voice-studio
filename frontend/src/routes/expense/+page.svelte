<script lang="ts">
	import { expenseBn } from '#lib/i18n/expense.bn.ts';
</script>

<svelte:head>
	<title>{expenseBn.placeholder.heading}</title>
</svelte:head>

<section class="placeholder-card" lang="bn">
	<span class="placeholder-mark" aria-hidden="true">৳</span>
	<h2>{expenseBn.placeholder.bodyLabel}</h2>
	<p>{expenseBn.placeholder.note}</p>
</section>

<style>
	.placeholder-card {
		width: 100%;
		padding: clamp(28px, 5vw, 48px);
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
		font-size: clamp(3.25rem, 9vw, 5rem);
		font-weight: 700;
		line-height: 1;
	}

	h2 {
		margin: 0 0 12px;
		color: var(--fg);
		font-family: var(--font-display);
		font-size: clamp(1.85rem, 4vw, 2.5rem);
		font-weight: 700;
		line-height: 1.25;
	}

	p {
		max-width: 34rem;
		margin: 0 auto;
		color: var(--muted);
		font-size: clamp(1rem, 2.5vw, 1.18rem);
		line-height: 1.8;
	}
</style>
