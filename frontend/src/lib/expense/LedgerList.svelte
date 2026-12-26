<script lang="ts">
	import type { LedgerTransaction } from '#lib/api/expense.ts';
	import {
		formatBengaliDate,
		formatTaka,
		toBengaliNumerals
	} from '#lib/format.ts';
	import {
		ACCOUNT_LABELS,
		CATEGORY_LABELS,
		ERROR_MESSAGES,
		expenseBn
	} from '#lib/i18n/expense.bn.ts';

	let {
		transactions,
		loading,
		error,
		onRetry
	}: {
		transactions: LedgerTransaction[];
		loading: boolean;
		error: string | null;
		onRetry?: () => void;
	} = $props();

	type TransactionGroup = {
		key: string;
		label: string;
		transactions: LedgerTransaction[];
	};

	function pad(value: number): string {
		return String(value).padStart(2, '0');
	}

	function localDayKey(iso: string): string {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return '';
		return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
	}

	function dayLabel(key: string, iso: string): string {
		const today = new Date();
		const yesterday = new Date(today);
		yesterday.setDate(today.getDate() - 1);

		if (key === localDayKey(today.toISOString())) return 'আজ';
		if (key === localDayKey(yesterday.toISOString())) return 'গতকাল';
		return formatBengaliDate(iso);
	}

	function timeLabel(iso: string): string {
		const date = new Date(iso);
		if (Number.isNaN(date.getTime())) return '';
		return `${toBengaliNumerals(pad(date.getHours()))}:${toBengaliNumerals(pad(date.getMinutes()))}`;
	}

	function categoryLabel(transaction: LedgerTransaction): string {
		if (transaction.category_id) {
			const category =
				CATEGORY_LABELS[transaction.category_id as keyof typeof CATEGORY_LABELS];
			if (category) return category;
		}
		if (transaction.note?.trim()) return transaction.note.trim();
		return transaction.kind === 'income'
			? expenseBn.ledger.incomeFallback
			: expenseBn.ledger.expenseFallback;
	}

	function accountLabel(accountId: string): string {
		return ACCOUNT_LABELS[accountId as keyof typeof ACCOUNT_LABELS] ?? accountId;
	}

	function amountLabel(transaction: LedgerTransaction): string {
		if (transaction.kind === 'income') {
			return `+${formatTaka(transaction.amount_minor)}`;
		}
		return formatTaka(transaction.amount_minor);
	}

	const groups = $derived.by(() => {
		const map = new Map<string, TransactionGroup>();
		for (const transaction of transactions) {
			const key = localDayKey(transaction.occurred_at);
			const existing = map.get(key);
			if (existing) {
				existing.transactions.push(transaction);
			} else {
				map.set(key, {
					key,
					label: dayLabel(key, transaction.occurred_at),
					transactions: [transaction]
				});
			}
		}
		return [...map.values()];
	});
</script>

<section class="ledger-list" lang="bn" aria-label={expenseBn.ledger.heading}>
	{#if loading}
		<div class="ledger-loading" role="status">{expenseBn.ledger.loading}</div>
	{:else if error}
		<div class="ledger-error" role="alert">
			<p>{ERROR_MESSAGES.network}</p>
			<button type="button" onclick={() => onRetry?.()}>{expenseBn.ledger.retry}</button>
		</div>
	{:else if transactions.length === 0}
		<div class="ledger-empty">{expenseBn.ledger.empty}</div>
	{:else}
		{#each groups as group (group.key)}
			<section class="ledger-day">
				<h3>{group.label}</h3>
				<div class="ledger-rows">
					{#each group.transactions as transaction (transaction.id)}
						<article class={['ledger-row', { voided: Boolean(transaction.voided_at) }]}>
							<div class="ledger-main">
								<div class={['ledger-title', { struck: Boolean(transaction.voided_at) }]}>
									{categoryLabel(transaction)}
								</div>
								{#if transaction.note?.trim() && transaction.note.trim() !== categoryLabel(transaction)}
									<div class={['ledger-note', { struck: Boolean(transaction.voided_at) }]}>
										{transaction.note}
									</div>
								{/if}
								<div class="ledger-meta">
									<span>{timeLabel(transaction.occurred_at)}</span>
									<span aria-hidden="true">•</span>
									<span>{accountLabel(transaction.account_id)}</span>
									{#if transaction.voided_at}
										<span class="voided-badge">{expenseBn.ledger.voided}</span>
									{/if}
								</div>
							</div>
							<div
								class={[
									'ledger-amount',
									transaction.kind === 'income' ? 'income' : 'expense'
								]}
							>
								{amountLabel(transaction)}
							</div>
						</article>
					{/each}
				</div>
			</section>
		{/each}
	{/if}
</section>

<style>
	.ledger-list {
		display: grid;
		gap: 18px;
		min-width: 0;
	}

	.ledger-loading,
	.ledger-empty,
	.ledger-error {
		border: 1px solid var(--line);
		border-radius: 18px;
		background: var(--panel);
		padding: 20px;
		color: var(--muted);
		text-align: center;
	}

	.ledger-error p {
		margin: 0 0 12px;
	}

	.ledger-error button {
		border: 1px solid var(--line);
		border-radius: 999px;
		background: transparent;
		color: var(--fg);
		padding: 8px 14px;
		cursor: pointer;
	}

	.ledger-day {
		display: grid;
		gap: 8px;
		min-width: 0;
	}

	.ledger-day h3 {
		margin: 0 2px 2px;
		color: var(--muted);
		font-size: 0.82rem;
		font-weight: 700;
	}

	.ledger-rows {
		display: grid;
		gap: 8px;
	}

	.ledger-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: 12px;
		min-width: 0;
		border: 1px solid var(--line);
		border-radius: 16px;
		background: var(--panel);
		padding: 14px 16px;
		box-shadow: 0 8px 24px rgba(64, 43, 20, 0.05);
	}

	.ledger-main {
		min-width: 0;
	}

	.ledger-title {
		overflow-wrap: anywhere;
		font-size: 1rem;
		font-weight: 700;
	}

	.ledger-note {
		margin-top: 2px;
		color: var(--muted);
		font-size: 0.78rem;
		overflow-wrap: anywhere;
	}

	.ledger-meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 5px;
		margin-top: 7px;
		color: var(--muted);
		font-size: 0.72rem;
	}

	.voided-badge {
		border-radius: 999px;
		background: color-mix(in srgb, var(--danger) 12%, transparent);
		color: var(--danger);
		padding: 2px 7px;
		font-size: 0.68rem;
	}

	.struck {
		text-decoration: line-through;
		opacity: 0.62;
	}

	.ledger-amount {
		white-space: nowrap;
		font-size: 1.04rem;
		font-weight: 700;
	}

	.ledger-amount.expense {
		color: var(--danger);
	}

	.ledger-amount.income {
		color: var(--success);
	}

	@media (max-width: 420px) {
		.ledger-row {
			padding: 12px;
		}

		.ledger-amount {
			font-size: 0.94rem;
		}
	}
</style>
