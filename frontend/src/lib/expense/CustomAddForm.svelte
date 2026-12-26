<script lang="ts">
	import {
		createTransaction,
		errorMessage,
		type CreateTransactionPayload
	} from '#lib/api/expense.ts';
	import { createIdempotencyKey } from '#lib/expense/idempotency.ts';
	import { parseTakaToMinor } from '#lib/format.ts';
	import {
		ACCOUNT_LABELS,
		CATEGORY_LABELS,
		ERROR_MESSAGES,
		expenseBn
	} from '#lib/i18n/expense.bn.ts';
	import { showToast } from '#lib/shared/toast.ts';

	type PendingSubmission = {
		key: string;
		payload: CreateTransactionPayload;
	};

	const accountOptions = Object.entries(ACCOUNT_LABELS) as [string, string][];
	const categoryOptions = Object.entries(CATEGORY_LABELS) as [string, string][];

	let { onAdded }: { onAdded?: () => void } = $props();

	let open = $state(false);
	let accountId = $state('acc_cash');
	let categoryId = $state('');
	let amount = $state('');
	let kind = $state<'expense' | 'income'>('expense');
	let occurredAtLocal = $state('');
	let note = $state('');
	let amountError = $state<string | null>(null);
	let occurredError = $state<string | null>(null);
	let submitError = $state<string | null>(null);
	let submitting = $state(false);
	let pending = $state<PendingSubmission | null>(null);

	function toDateTimeLocal(date: Date): string {
		const pad = (value: number) => String(value).padStart(2, '0');
		return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
	}

	function resetFields(): void {
		accountId = 'acc_cash';
		categoryId = '';
		amount = '';
		kind = 'expense';
		occurredAtLocal = '';
		note = '';
		amountError = null;
		occurredError = null;
		submitError = null;
		pending = null;
	}

	function openForm(): void {
		resetFields();
		occurredAtLocal = toDateTimeLocal(new Date());
		open = true;
	}

	function closeForm(): void {
		if (submitting) return;
		open = false;
		resetFields();
	}

	function clearPending(): void {
		if (pending || submitError) {
			pending = null;
			submitError = null;
		}
		if (amountError) amountError = null;
		if (occurredError) occurredError = null;
	}

	async function send(entry: PendingSubmission): Promise<void> {
		submitting = true;

		try {
			await createTransaction(entry.key, entry.payload);
			showToast(expenseBn.transactionForm.success, { tone: 'success' });
			open = false;
			resetFields();
			onAdded?.();
		} catch (error) {
			submitError = errorMessage(error);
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

		const minor = parseTakaToMinor(amount);
		if (minor === null) {
			amountError = ERROR_MESSAGES.negative_amount;
			return;
		}
		amountError = null;

		const occurredDate = new Date(occurredAtLocal);
		if (!occurredAtLocal || Number.isNaN(occurredDate.getTime())) {
			occurredError = ERROR_MESSAGES.invalid_occurred_at;
			return;
		}
		occurredError = null;

		const trimmedNote = note.trim();
		const entry: PendingSubmission = {
			key: createIdempotencyKey('custom'),
			payload: {
				amount_minor: kind === 'income' ? minor : -minor,
				account_id: accountId,
				category_id: categoryId || null,
				kind,
				occurred_at: occurredDate.toISOString(),
				note: trimmedNote ? trimmedNote : null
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

<div class="custom-add" lang="bn">
	{#if !open}
		<button type="button" class="custom-open" onclick={openForm}>
			{expenseBn.customAdd.open}
		</button>
	{:else}
		<section class="custom-panel" aria-labelledby="custom-add-title">
			<h2 id="custom-add-title">{expenseBn.customAdd.heading}</h2>

			<form onsubmit={handleSubmit}>
				<div class="custom-grid">
					<div class="field">
						<label class="field-label" for="custom-account">
							{expenseBn.customAdd.accountLabel}
						</label>
						<select
							id="custom-account"
							name="account"
							bind:value={accountId}
							onchange={clearPending}
							disabled={submitting}
						>
							{#each accountOptions as [value, label] (value)}
								<option {value}>{label}</option>
							{/each}
						</select>
					</div>

					<div class="field">
						<label class="field-label" for="custom-category">
							{expenseBn.customAdd.categoryLabel}
						</label>
						<select
							id="custom-category"
							name="category"
							bind:value={categoryId}
							onchange={clearPending}
							disabled={submitting}
						>
							<option value="">{expenseBn.customAdd.categoryNone}</option>
							{#each categoryOptions as [value, label] (value)}
								<option {value}>{label}</option>
							{/each}
						</select>
					</div>

					<div class="field">
						<label class="field-label" for="custom-amount">
							{expenseBn.transactionForm.amountLabel}
						</label>
						<div class={['amount-control', { invalid: Boolean(amountError) }]}>
							<span class="currency-symbol" aria-hidden="true">৳</span>
							<input
								id="custom-amount"
								name="amount"
								type="text"
								inputmode="decimal"
								autocomplete="off"
								placeholder={expenseBn.transactionForm.amountPlaceholder}
								bind:value={amount}
								oninput={clearPending}
								disabled={submitting}
								aria-invalid={amountError ? 'true' : undefined}
								aria-describedby={amountError ? 'custom-amount-error' : undefined}
							/>
						</div>
						{#if amountError}
							<p id="custom-amount-error" class="form-error" role="alert">{amountError}</p>
						{/if}
					</div>

					<div class="field">
						<label class="field-label" for="custom-kind">
							{expenseBn.customAdd.kindLabel}
						</label>
						<select
							id="custom-kind"
							name="kind"
							bind:value={kind}
							onchange={clearPending}
							disabled={submitting}
						>
							<option value="expense">{expenseBn.customAdd.kindExpense}</option>
							<option value="income">{expenseBn.customAdd.kindIncome}</option>
						</select>
					</div>

					<div class="field">
						<label class="field-label" for="custom-occurred">
							{expenseBn.customAdd.occurredAtLabel}
						</label>
						<input
							id="custom-occurred"
							name="occurred_at"
							type="datetime-local"
							bind:value={occurredAtLocal}
							oninput={clearPending}
							disabled={submitting}
							aria-invalid={occurredError ? 'true' : undefined}
							aria-describedby={occurredError ? 'custom-occurred-error' : undefined}
						/>
						{#if occurredError}
							<p id="custom-occurred-error" class="form-error" role="alert">
								{occurredError}
							</p>
						{/if}
					</div>

					<div class="field field-wide">
						<label class="field-label" for="custom-note">
							{expenseBn.customAdd.noteLabel}
						</label>
						<textarea
							id="custom-note"
							name="note"
							rows="2"
							placeholder={expenseBn.customAdd.notePlaceholder}
							bind:value={note}
							oninput={clearPending}
							disabled={submitting}
						></textarea>
					</div>
				</div>

				{#if submitError}
					<div class="submit-error" role="alert">
						<p class="form-error">{submitError}</p>
						<button type="button" class="retry-button" onclick={retry} disabled={submitting}>
							{submitting
								? expenseBn.transactionForm.submitting
								: expenseBn.transactionForm.retry}
						</button>
					</div>
				{/if}

				<div class="form-actions">
					{#if !submitError}
						<button type="submit" class="submit-button" disabled={submitting}>
							{submitting
								? expenseBn.transactionForm.submitting
								: expenseBn.transactionForm.submit}
						</button>
					{/if}
					<button type="button" class="cancel-button" onclick={closeForm} disabled={submitting}>
						{expenseBn.customAdd.cancel}
					</button>
				</div>
			</form>
		</section>
	{/if}
</div>

<style>
	.custom-add {
		width: 100%;
	}

	.custom-open {
		min-height: 44px;
		padding: 0 18px;
		background: var(--panel);
		border: 1px solid var(--accent);
		border-radius: 12px;
		color: var(--fg);
		font-family: var(--font-body);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.3;
		cursor: pointer;
		box-shadow: 0 8px 22px color-mix(in srgb, var(--fg) 6%, transparent);
	}

	.custom-open:hover {
		background: color-mix(in srgb, var(--accent) 16%, var(--panel));
	}

	.custom-open:focus-visible,
	.submit-button:focus-visible,
	.retry-button:focus-visible,
	.cancel-button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.custom-panel {
		padding: clamp(20px, 3vw, 28px);
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 24px;
		box-shadow: 0 16px 40px color-mix(in srgb, var(--fg) 7%, transparent);
	}

	.custom-panel h2 {
		margin: 0 0 16px;
		color: var(--fg);
		font-family: var(--font-display);
		font-size: clamp(1.5rem, 3vw, 1.85rem);
		font-weight: 700;
		line-height: 1.25;
	}

	.custom-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		gap: 14px;
	}

	.field {
		min-width: 0;
	}

	.field-wide {
		grid-column: 1 / -1;
	}

	.field-label {
		display: block;
		margin-bottom: 6px;
		color: var(--muted);
		font-size: 0.92rem;
		font-weight: 700;
		line-height: 1.4;
	}

	select,
	input,
	textarea {
		width: 100%;
		min-height: 44px;
		padding: 10px 12px;
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: 12px;
		color: var(--fg);
		font-family: var(--font-body);
		font-size: 1rem;
		line-height: 1.5;
	}

	textarea {
		min-height: 82px;
		resize: vertical;
	}

	select:focus-visible,
	input:focus-visible,
	textarea:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}

	select:disabled,
	input:disabled,
	textarea:disabled {
		opacity: 0.65;
		cursor: wait;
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
		min-height: 42px;
		padding: 0 4px;
		background: transparent;
		border: 0;
		font-size: 1.08rem;
		font-weight: 600;
	}

	.amount-control input:focus-visible {
		outline: none;
	}

	.amount-control input::placeholder {
		color: var(--muted);
		opacity: 0.75;
	}

	.submit-error {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
		margin-top: 14px;
	}

	.form-error {
		flex: 1 1 14rem;
		margin: 6px 0 0;
		color: var(--danger);
		font-size: 0.96rem;
		font-weight: 600;
		line-height: 1.5;
	}

	.submit-error .form-error {
		margin: 0;
	}

	.form-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 18px;
	}

	.submit-button,
	.retry-button,
	.cancel-button {
		min-height: 44px;
		padding: 0 18px;
		border-radius: 12px;
		font-family: var(--font-body);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.3;
		cursor: pointer;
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

	.retry-button {
		background: transparent;
		border: 1px solid var(--accent);
		color: var(--fg);
	}

	.retry-button:hover:not(:disabled) {
		background: color-mix(in srgb, var(--accent) 16%, transparent);
	}

	.cancel-button {
		background: var(--panel);
		border: 1px solid var(--line);
		color: var(--fg);
	}

	.cancel-button:hover:not(:disabled) {
		border-color: var(--accent);
	}

	.submit-button:disabled,
	.retry-button:disabled,
	.cancel-button:disabled,
	.custom-open:disabled {
		opacity: 0.65;
		cursor: wait;
	}

	@media (max-width: 420px) {
		.submit-button,
		.retry-button,
		.cancel-button,
		.custom-open {
			width: 100%;
		}
	}
</style>
