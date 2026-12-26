<script lang="ts">
	import {
		createTransaction,
		errorMessage,
		type CreateTransactionPayload
	} from '#lib/api/expense.ts';
	import { createIdempotencyKey } from '#lib/expense/idempotency.ts';
	import { formatTaka, parseTakaToMinor } from '#lib/format.ts';
	import { ERROR_MESSAGES, expenseBn } from '#lib/i18n/expense.bn.ts';
	import { showToast } from '#lib/shared/toast.ts';

	type PendingSubmission = {
		key: string;
		payload: CreateTransactionPayload;
	};

	let {
		cashBalance,
		loading,
		error,
		onRetry,
		onUpdated
	}: {
		cashBalance: number | null;
		loading: boolean;
		error: string | null;
		onRetry: () => void;
		onUpdated: () => void;
	} = $props();

	let open = $state(false);
	let amount = $state('');
	let amountError = $state<string | null>(null);
	let submitError = $state<string | null>(null);
	let submitting = $state(false);
	let pending = $state<PendingSubmission | null>(null);

	function resetForm(): void {
		amount = '';
		amountError = null;
		submitError = null;
		pending = null;
	}

	function openForm(): void {
		resetForm();
		open = true;
	}

	function closeForm(): void {
		if (submitting) return;
		open = false;
		resetForm();
	}

	function clearPending(): void {
		if (pending || submitError) {
			pending = null;
			submitError = null;
		}
		if (amountError) amountError = null;
	}

	async function send(entry: PendingSubmission): Promise<void> {
		submitting = true;

		try {
			await createTransaction(entry.key, entry.payload);
			showToast(expenseBn.totalHero.success, { tone: 'success' });
			open = false;
			resetForm();
			onUpdated();
		} catch (failure) {
			submitError = errorMessage(failure);
		} finally {
			submitting = false;
		}
	}

	function submit(): void {
		if (submitting) return;

		if (pending) {
			void send(pending);
			return;
		}

		const targetMinor = parseTakaToMinor(amount);
		if (targetMinor === null) {
			amountError = ERROR_MESSAGES.negative_amount;
			return;
		}
		amountError = null;

		if (cashBalance === null) {
			submitError = expenseBn.accounts.loading;
			return;
		}

		const delta = targetMinor - cashBalance;
		if (delta === 0) {
			showToast(expenseBn.totalHero.alreadyCorrect, { tone: 'info' });
			closeForm();
			return;
		}

		const isIncome = delta > 0;
		const entry: PendingSubmission = {
			key: createIdempotencyKey('bl'),
			payload: {
				// Backend balances are the signed sum of amount_minor, so expenses
				// are stored as negative values.
				amount_minor: delta,
				account_id: 'acc_cash',
				category_id: null,
				kind: isIncome ? 'income' : 'expense',
				occurred_at: new Date().toISOString(),
				note: isIncome
					? expenseBn.totalHero.startingBalanceNote
					: expenseBn.totalHero.adjustmentNote
			}
		};

		submitError = null;
		pending = entry;
		void send(entry);
	}

	function handleSubmit(event: SubmitEvent): void {
		event.preventDefault();
		submit();
	}

	function retry(): void {
		if (submitting || !pending) return;
		void send(pending);
	}
</script>

<section class="total-hero" lang="bn" aria-labelledby="total-hero-label">
	<div class="hero-card">
		{#if loading && cashBalance === null}
			<div class="hero-state" role="status">{expenseBn.accounts.loading}</div>
		{:else if error && cashBalance === null}
			<div class="hero-state hero-error" role="alert">
				<p>{error}</p>
				<button type="button" class="retry-button" onclick={onRetry}>
					{expenseBn.accounts.retry}
				</button>
			</div>
		{:else if cashBalance === null}
			<div class="hero-state hero-error" role="alert">
				<p>{expenseBn.accounts.empty}</p>
				<button type="button" class="retry-button" onclick={onRetry}>
					{expenseBn.accounts.retry}
				</button>
			</div>
		{:else}
			<div class="hero-summary">
				<p id="total-hero-label" class="hero-label">{expenseBn.totalHero.label}</p>
				<p class={['hero-value', { negative: cashBalance < 0 }]}>
					{formatTaka(cashBalance)}
				</p>
				{#if !open}
					<button
						type="button"
						class="set-button"
						onclick={openForm}
						disabled={loading}
					>
						{expenseBn.totalHero.setButton}
					</button>
				{/if}
			</div>

			{#if open}
				<form class="set-form" onsubmit={handleSubmit}>
					<div class="amount-field">
						<label class="field-label" for="total-amount">
							{expenseBn.transactionForm.amountLabel}
						</label>
						<div class={['amount-control', { invalid: Boolean(amountError) }]}>
							<span class="currency-symbol" aria-hidden="true">৳</span>
							<input
								id="total-amount"
								name="amount"
								type="text"
								inputmode="decimal"
								autocomplete="off"
								placeholder={expenseBn.transactionForm.amountPlaceholder}
								bind:value={amount}
								oninput={clearPending}
								disabled={submitting}
								aria-invalid={amountError ? 'true' : undefined}
								aria-describedby={amountError ? 'total-amount-error' : undefined}
							/>
						</div>
						{#if amountError}
							<p id="total-amount-error" class="form-error" role="alert">{amountError}</p>
						{/if}
					</div>

					{#if submitError}
						<div class="submit-error" role="alert">
							<p class="form-error">{submitError}</p>
							<button type="button" class="retry-button" onclick={retry} disabled={submitting}>
								{submitting
									? expenseBn.totalHero.submitting
									: expenseBn.transactionForm.retry}
							</button>
						</div>
					{/if}

					<div class="form-actions">
						{#if !submitError}
							<button type="submit" class="submit-button" disabled={submitting}>
								{submitting ? expenseBn.totalHero.submitting : expenseBn.totalHero.submit}
							</button>
						{/if}
						<button type="button" class="cancel-button" onclick={closeForm} disabled={submitting}>
							{expenseBn.totalHero.cancel}
						</button>
					</div>
				</form>
			{/if}
		{/if}
	</div>
</section>

<style>
	.total-hero {
		width: 100%;
	}

	.hero-card {
		padding: clamp(22px, 4vw, 32px);
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 24px;
		box-shadow: 0 20px 50px color-mix(in srgb, var(--fg) 9%, transparent);
	}

	.hero-summary {
		display: grid;
		justify-items: start;
		gap: 10px;
	}

	.hero-label {
		margin: 0;
		color: var(--muted);
		font-size: clamp(1rem, 2.2vw, 1.15rem);
		font-weight: 700;
		line-height: 1.4;
	}

	.hero-value {
		margin: 0;
		color: var(--fg);
		font-family: var(--font-display);
		font-size: clamp(2.75rem, 9vw, 4.75rem);
		font-weight: 700;
		line-height: 1.1;
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
		font-variant-numeric: tabular-nums;
	}

	.hero-value.negative {
		color: var(--danger);
	}

	.hero-state {
		display: grid;
		justify-items: start;
		gap: 12px;
		color: var(--muted);
		font-size: 1rem;
		line-height: 1.6;
	}

	.hero-state p {
		margin: 0;
	}

	.hero-error {
		color: var(--danger);
	}

	.set-button,
	.submit-button,
	.cancel-button,
	.retry-button {
		min-height: 44px;
		padding: 0 18px;
		border-radius: 12px;
		font-family: var(--font-body);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.3;
		cursor: pointer;
	}

	.set-button {
		margin-top: 6px;
		background: var(--accent);
		border: 1px solid var(--accent);
		color: var(--fg);
		box-shadow: 0 8px 22px color-mix(in srgb, var(--accent) 24%, transparent);
	}

	.set-button:hover:not(:disabled) {
		background: color-mix(in srgb, var(--accent) 84%, var(--panel));
	}

	.set-button:focus-visible,
	.submit-button:focus-visible,
	.cancel-button:focus-visible,
	.retry-button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.set-form {
		display: grid;
		gap: 14px;
		margin-top: 20px;
		padding-top: 20px;
		border-top: 1px solid var(--line);
	}

	.amount-field {
		min-width: 0;
	}

	.field-label {
		display: block;
		margin-bottom: 6px;
		color: var(--muted);
		font-size: 0.92rem;
		font-weight: 700;
		line-height: 1.4;
	}

	.amount-control {
		display: flex;
		align-items: center;
		gap: 4px;
		min-height: 44px;
		padding: 0 12px;
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: 12px;
	}

	.amount-control:focus-within {
		border-color: var(--accent);
		box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 24%, transparent);
	}

	.amount-control.invalid {
		border-color: var(--danger);
	}

	.currency-symbol {
		flex: none;
		color: var(--accent);
		font-family: var(--font-display);
		font-size: 1.3rem;
		font-weight: 700;
		line-height: 1;
	}

	.amount-control input {
		width: 100%;
		min-width: 0;
		min-height: 42px;
		padding: 0 4px;
		background: transparent;
		border: 0;
		color: var(--fg);
		font-family: var(--font-body);
		font-size: 1.08rem;
		font-weight: 600;
		outline: none;
	}

	.amount-control input::placeholder {
		color: var(--muted);
		opacity: 0.75;
	}

	.form-actions,
	.submit-error {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}

	.form-error {
		flex: 1 1 14rem;
		margin: 0;
		color: var(--danger);
		font-size: 0.96rem;
		font-weight: 600;
		line-height: 1.5;
	}

	.amount-field > .form-error {
		margin-top: 6px;
	}

	.submit-button {
		background: var(--accent);
		border: 1px solid var(--accent);
		color: var(--fg);
		box-shadow: 0 8px 22px color-mix(in srgb, var(--accent) 24%, transparent);
	}

	.submit-button:hover:not(:disabled) {
		background: color-mix(in srgb, var(--accent) 84%, var(--panel));
	}

	.cancel-button {
		background: var(--panel);
		border: 1px solid var(--line);
		color: var(--fg);
	}

	.cancel-button:hover:not(:disabled) {
		border-color: var(--accent);
	}

	.retry-button {
		background: transparent;
		border: 1px solid var(--accent);
		color: var(--fg);
	}

	.retry-button:hover:not(:disabled) {
		background: color-mix(in srgb, var(--accent) 16%, transparent);
	}

	.set-button:disabled,
	.submit-button:disabled,
	.cancel-button:disabled,
	.retry-button:disabled {
		opacity: 0.65;
		cursor: wait;
	}

	@media (max-width: 420px) {
		.set-button,
		.submit-button,
		.cancel-button,
		.retry-button {
			width: 100%;
		}
	}
</style>
