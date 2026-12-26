<script lang="ts">
	import {
		createTransaction,
		errorMessage,
		type CreateTransactionPayload
	} from '#lib/api/expense.ts';
	import { createIdempotencyKey } from '#lib/expense/idempotency.ts';
	import { parseTakaToMinor } from '#lib/format.ts';
	import { ERROR_MESSAGES, expenseBn } from '#lib/i18n/expense.bn.ts';
	import { showToast } from '#lib/shared/toast.ts';

	type Preset = {
		key: 'bus' | 'tea' | 'biryani' | 'shop';
		categoryId: string;
	};

	type PendingSubmission = {
		key: string;
		payload: CreateTransactionPayload;
	};

	const PRESETS: Preset[] = [
		{ key: 'bus', categoryId: 'cat_transport' },
		{ key: 'tea', categoryId: 'cat_food' },
		{ key: 'biryani', categoryId: 'cat_food' },
		{ key: 'shop', categoryId: 'cat_food' }
	];

	let { onAdded }: { onAdded?: () => void } = $props();

	let selected = $state<Preset | null>(null);
	let amount = $state('');
	let amountError = $state<string | null>(null);
	let submitError = $state<string | null>(null);
	let submitting = $state(false);
	let pending = $state<PendingSubmission | null>(null);

	function selectPreset(preset: Preset): void {
		if (submitting) return;
		selected = preset;
		amount = '';
		amountError = null;
		submitError = null;
		pending = null;
	}

	function clearPending(): void {
		if (pending || submitError) {
			pending = null;
			submitError = null;
		}
		if (amountError) {
			amountError = null;
		}
	}

	function resetForm(): void {
		selected = null;
		amount = '';
		amountError = null;
		submitError = null;
		pending = null;
	}

	async function send(entry: PendingSubmission): Promise<void> {
		submitting = true;

		try {
			await createTransaction(entry.key, entry.payload);
			showToast(expenseBn.transactionForm.success, { tone: 'success' });
			resetForm();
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

		if (!selected) return;

		const minor = parseTakaToMinor(amount);
		if (minor === null) {
			amountError = ERROR_MESSAGES.negative_amount;
			return;
		}

		amountError = null;
		submitError = null;
		const entry: PendingSubmission = {
			key: createIdempotencyKey('qk'),
			payload: {
				amount_minor: -minor,
				account_id: 'acc_cash',
				category_id: selected.categoryId,
				kind: 'expense',
				occurred_at: new Date().toISOString()
			}
		};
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

<section class="quick-add" lang="bn" aria-labelledby="quick-add-title">
	<h2 id="quick-add-title">{expenseBn.quickAdd.heading}</h2>

	<div class="preset-list">
		{#each PRESETS as preset (preset.key)}
			<button
				type="button"
				class={['preset-chip', { selected: selected?.key === preset.key }]}
				aria-pressed={selected?.key === preset.key}
				aria-controls="quick-add-form"
				disabled={submitting}
				onclick={() => selectPreset(preset)}
			>
				{expenseBn.quickAdd.presets[preset.key]}
			</button>
		{/each}
	</div>

	{#if selected}
		<form id="quick-add-form" class="quick-form" onsubmit={handleSubmit}>
			<div class="form-row">
				<div class="amount-field">
					<label class="field-label" for="quick-amount">
						{expenseBn.transactionForm.amountLabel}
					</label>
					<div class={['amount-control', { invalid: Boolean(amountError) }]}>
						<span class="currency-symbol" aria-hidden="true">৳</span>
						<input
							id="quick-amount"
							name="amount"
							type="text"
							inputmode="decimal"
							autocomplete="off"
							placeholder={expenseBn.transactionForm.amountPlaceholder}
							bind:value={amount}
							oninput={clearPending}
							disabled={submitting}
							aria-invalid={amountError ? 'true' : undefined}
							aria-describedby={amountError ? 'quick-amount-error' : undefined}
						/>
					</div>
					{#if amountError}
						<p id="quick-amount-error" class="form-error" role="alert">{amountError}</p>
					{/if}
				</div>

				{#if !submitError}
					<button type="submit" class="submit-button" disabled={submitting}>
						{submitting
							? expenseBn.transactionForm.submitting
							: expenseBn.transactionForm.submit}
					</button>
				{/if}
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
		</form>
	{/if}
</section>

<style>
	.quick-add {
		width: 100%;
	}

	.quick-add h2 {
		margin: 0 0 12px;
		color: var(--fg);
		font-family: var(--font-display);
		font-size: clamp(1.4rem, 3vw, 1.75rem);
		font-weight: 700;
		line-height: 1.25;
	}

	.preset-list {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.preset-chip {
		min-height: 44px;
		padding: 0 18px;
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 999px;
		color: var(--fg);
		font-family: var(--font-body);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.3;
		cursor: pointer;
		box-shadow: 0 6px 18px color-mix(in srgb, var(--fg) 6%, transparent);
	}

	.preset-chip:hover:not(:disabled) {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 10%, var(--panel));
	}

	.preset-chip.selected {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 20%, var(--panel));
	}

	.preset-chip:focus-visible,
	.submit-button:focus-visible,
	.retry-button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.preset-chip:disabled {
		opacity: 0.65;
		cursor: wait;
	}

	.quick-form {
		display: grid;
		gap: 12px;
		margin-top: 14px;
		padding: clamp(18px, 3vw, 24px);
		background: var(--panel);
		border: 1px solid var(--line);
		border-radius: 20px;
		box-shadow: 0 16px 40px color-mix(in srgb, var(--fg) 7%, transparent);
	}

	.form-row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 12px;
	}

	.amount-field {
		flex: 1 1 14rem;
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

	.submit-button,
	.retry-button {
		min-height: 44px;
		padding: 0 18px;
		border: 1px solid var(--accent);
		border-radius: 12px;
		font-family: var(--font-body);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.3;
		cursor: pointer;
	}

	.submit-button {
		background: var(--accent);
		color: var(--fg);
		box-shadow: 0 8px 22px color-mix(in srgb, var(--accent) 24%, transparent);
	}

	.submit-button:hover:not(:disabled) {
		background: color-mix(in srgb, var(--accent) 84%, var(--panel));
	}

	.retry-button {
		background: transparent;
		color: var(--fg);
	}

	.retry-button:hover:not(:disabled) {
		background: color-mix(in srgb, var(--accent) 16%, transparent);
	}

	.submit-button:disabled,
	.retry-button:disabled {
		opacity: 0.65;
		cursor: wait;
	}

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
		font-family: var(--font-body);
		font-size: 0.96rem;
		font-weight: 600;
		line-height: 1.5;
	}

	@media (max-width: 420px) {
		.form-row {
			align-items: stretch;
		}

		.submit-button,
		.retry-button {
			width: 100%;
		}
	}
</style>
