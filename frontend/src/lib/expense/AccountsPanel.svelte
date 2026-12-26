<script lang="ts">
	import type { ExpenseAccount } from '#lib/api/expense.ts';
	import { formatTaka } from '#lib/format.ts';
	import { ACCOUNT_LABELS, expenseBn } from '#lib/i18n/expense.bn.ts';

	let {
		accounts,
		loading,
		error,
		onRetry
	}: {
		accounts: ExpenseAccount[];
		loading: boolean;
		error: string | null;
		onRetry: () => void;
	} = $props();

	const spendingAccounts = $derived(accounts.filter((account) => !account.is_savings));
	const savingsAccounts = $derived(accounts.filter((account) => account.is_savings));

	function accountLabel(account: ExpenseAccount): string {
		return ACCOUNT_LABELS[account.id as keyof typeof ACCOUNT_LABELS] ?? account.name;
	}
</script>

{#snippet accountGroup(title: string, list: ExpenseAccount[])}
	<section class="account-group">
		<h2>{title}</h2>
		<ul class="account-list">
			{#each list as account (account.id)}
				<li class="account-row">
					<span class="account-name">{accountLabel(account)}</span>
					<span
						class={[
							'account-balance',
							{ negative: account.balance_minor < 0, positive: account.balance_minor > 0 }
						]}
					>
						{formatTaka(account.balance_minor, { showSign: true })}
					</span>
				</li>
			{/each}
		</ul>
	</section>
{/snippet}

<div class="accounts-wrap" lang="bn">
	{#if loading}
		<div class="accounts-state" role="status">{expenseBn.accounts.loading}</div>
	{:else if error}
		<div class="accounts-state accounts-error" role="alert">
			<p>{error}</p>
			<button type="button" class="accounts-retry" onclick={onRetry}>
				{expenseBn.accounts.retry}
			</button>
		</div>
	{:else if accounts.length === 0}
		<div class="accounts-state">{expenseBn.accounts.empty}</div>
	{:else}
		<div class="accounts-panel">
			{#if spendingAccounts.length > 0}
				{@render accountGroup(expenseBn.accounts.spendingTitle, spendingAccounts)}
			{/if}
			{#if savingsAccounts.length > 0}
				{@render accountGroup(expenseBn.accounts.savingsTitle, savingsAccounts)}
			{/if}
		</div>
	{/if}
</div>

<style>
	.accounts-wrap {
		width: 100%;
	}

	.accounts-panel {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		gap: clamp(16px, 3vw, 24px);
	}

	.account-group {
		padding: clamp(20px, 3vw, 28px);
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 24px;
		box-shadow: 0 16px 40px color-mix(in srgb, var(--fg) 7%, transparent);
	}

	.account-group h2 {
		margin: 0 0 16px;
		color: var(--fg);
		font-family: var(--font-display);
		font-size: clamp(1.35rem, 3vw, 1.75rem);
		font-weight: 700;
		line-height: 1.25;
	}

	.account-list {
		display: grid;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.account-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		padding-top: 12px;
		border-top: 1px solid var(--line);
	}

	.account-row:first-child {
		padding-top: 0;
		border-top: 0;
	}

	.account-name {
		color: var(--muted);
		font-size: 1rem;
		line-height: 1.5;
	}

	.account-balance {
		color: var(--fg);
		font-family: var(--font-display);
		font-size: clamp(1.25rem, 2.6vw, 1.5rem);
		font-weight: 700;
		line-height: 1.2;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}

	.account-balance.negative {
		color: var(--danger);
	}

	.account-balance.positive {
		color: var(--success);
	}

	.accounts-state {
		display: grid;
		justify-items: center;
		gap: 14px;
		padding: clamp(20px, 3vw, 28px);
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 24px;
		color: var(--muted);
		font-size: 1rem;
		line-height: 1.6;
		text-align: center;
	}

	.accounts-state p {
		margin: 0;
	}

	.accounts-error {
		border-color: var(--danger);
		color: var(--danger);
	}

	.accounts-retry {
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

	.accounts-retry:hover {
		background: color-mix(in srgb, var(--accent) 16%, transparent);
	}

	.accounts-retry:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
