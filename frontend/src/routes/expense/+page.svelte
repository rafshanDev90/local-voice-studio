<script lang="ts">
	import { onMount } from 'svelte';
	import {
		errorMessage,
		fetchAccounts,
		type ExpenseAccount
	} from '#lib/api/expense.ts';
	import AccountsPanel from '#lib/expense/AccountsPanel.svelte';
	import CustomAddForm from '#lib/expense/CustomAddForm.svelte';
	import QuickAdd from '#lib/expense/QuickAdd.svelte';
	import { expenseBn } from '#lib/i18n/expense.bn.ts';
	import { showToast } from '#lib/shared/toast.ts';

	let accounts = $state<ExpenseAccount[]>([]);
	let loading = $state(true);
	let loadError = $state<string | null>(null);
	let mounted = false;
	let requestSeq = 0;

	async function loadAccounts(announceFailure = false): Promise<void> {
		const requestId = ++requestSeq;
		loading = true;
		loadError = null;

		try {
			const result = await fetchAccounts();
			if (!mounted || requestId !== requestSeq) return;
			accounts = result;
		} catch (error) {
			if (!mounted || requestId !== requestSeq) return;
			const message = errorMessage(error);
			loadError = message;

			if (announceFailure) {
				showToast(message, { tone: 'error' });
			}
		} finally {
			if (mounted && requestId === requestSeq) {
				loading = false;
			}
		}
	}

	onMount(() => {
		mounted = true;
		void loadAccounts();

		return () => {
			mounted = false;
		};
	});
</script>

<svelte:head>
	<title>{expenseBn.placeholder.heading}</title>
</svelte:head>

<QuickAdd onAdded={() => void loadAccounts()} />
<CustomAddForm onAdded={() => void loadAccounts()} />

<AccountsPanel
	{accounts}
	{loading}
	error={loadError}
	onRetry={() => void loadAccounts(true)}
/>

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
