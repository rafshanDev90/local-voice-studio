<script lang="ts">
	import { onMount } from 'svelte';
	import {
		errorMessage,
		fetchAccounts,
		fetchTransactions,
		type ExpenseAccount,
		type LedgerTransaction
	} from '#lib/api/expense.ts';
	import CustomAddForm from '#lib/expense/CustomAddForm.svelte';
	import LedgerList from '#lib/expense/LedgerList.svelte';
	import QuickAdd from '#lib/expense/QuickAdd.svelte';
	import TotalBalanceHero from '#lib/expense/TotalBalanceHero.svelte';
	import { expenseBn } from '#lib/i18n/expense.bn.ts';
	import { showToast } from '#lib/shared/toast.ts';

	let accounts = $state<ExpenseAccount[]>([]);
	let loading = $state(true);
	let loadError = $state<string | null>(null);
	let transactions = $state<LedgerTransaction[]>([]);
	let txLoading = $state(false);
	let txError = $state<string | null>(null);
	let mounted = false;
	let requestSeq = 0;
	let txRequestSeq = 0;

	const cashBalance = $derived(
		accounts.find((account) => account.id === 'acc_cash')?.balance_minor ?? null
	);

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

	async function loadTransactions(): Promise<void> {
		const requestId = ++txRequestSeq;
		txLoading = true;
		txError = null;

		try {
			const result = await fetchTransactions();
			if (!mounted || requestId !== txRequestSeq) return;
			transactions = result;
		} catch (error) {
			if (!mounted || requestId !== txRequestSeq) return;
			txError = errorMessage(error);
		} finally {
			if (mounted && requestId === txRequestSeq) {
				txLoading = false;
			}
		}
	}

	function refreshAfterWrite(): void {
		void loadAccounts();
		void loadTransactions();
	}

	onMount(() => {
		mounted = true;
		void loadAccounts();
		void loadTransactions();

		return () => {
			mounted = false;
		};
	});
</script>

<svelte:head>
	<title>{expenseBn.placeholder.heading}</title>
</svelte:head>

<TotalBalanceHero
	{cashBalance}
	{loading}
	error={loadError}
	onRetry={() => void loadAccounts(true)}
	onUpdated={refreshAfterWrite}
/>

<QuickAdd onAdded={refreshAfterWrite} />
<CustomAddForm onAdded={refreshAfterWrite} />

<section class="ledger-section" lang="bn" aria-labelledby="ledger-heading">
	<h2 id="ledger-heading">{expenseBn.ledger.heading}</h2>
	<LedgerList
		{transactions}
		loading={txLoading}
		error={txError}
		onRetry={() => void loadTransactions()}
	/>
</section>

<style>
	.ledger-section {
		width: min(920px, calc(100% - 32px));
		margin: 28px auto 56px;
	}

	.ledger-section h2 {
		margin: 0 0 14px;
		font-family: var(--font-display);
		font-size: 1.55rem;
	}

	@media (max-width: 420px) {
		.ledger-section {
			width: calc(100% - 24px);
			margin-top: 22px;
		}
	}
</style>
