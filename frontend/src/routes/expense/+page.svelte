<script lang="ts">
	import { onMount } from 'svelte';
	import {
		errorMessage,
		fetchAccounts,
		type ExpenseAccount
	} from '#lib/api/expense.ts';
	import CustomAddForm from '#lib/expense/CustomAddForm.svelte';
	import QuickAdd from '#lib/expense/QuickAdd.svelte';
	import TotalBalanceHero from '#lib/expense/TotalBalanceHero.svelte';
	import { expenseBn } from '#lib/i18n/expense.bn.ts';
	import { showToast } from '#lib/shared/toast.ts';

	let accounts = $state<ExpenseAccount[]>([]);
	let loading = $state(true);
	let loadError = $state<string | null>(null);
	let mounted = false;
	let requestSeq = 0;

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

<TotalBalanceHero
	{cashBalance}
	{loading}
	error={loadError}
	onRetry={() => void loadAccounts(true)}
	onUpdated={() => void loadAccounts()}
/>

<QuickAdd onAdded={() => void loadAccounts()} />
<CustomAddForm onAdded={() => void loadAccounts()} />
