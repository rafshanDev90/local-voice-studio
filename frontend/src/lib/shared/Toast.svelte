<script lang="ts">
	import { dismissToast, toasts } from '#lib/shared/toast.ts';

	let { dismissLabel }: { dismissLabel: string } = $props();
</script>

<div class="toast-region" aria-live="polite" aria-atomic="false">
	{#each $toasts as toast (toast.id)}
		<div
			class={[
				'toast',
				{ 'toast-success': toast.tone === 'success', 'toast-error': toast.tone === 'error' }
			]}
			role={toast.tone === 'error' ? 'alert' : 'status'}
		>
			<span class="toast-message">{toast.message}</span>
			<button
				class="toast-dismiss"
				type="button"
				aria-label={dismissLabel}
				onclick={() => dismissToast(toast.id)}
			>
				×
			</button>
		</div>
	{/each}
</div>

<style>
	.toast-region {
		position: fixed;
		left: 50%;
		bottom: 24px;
		z-index: 150;
		display: grid;
		gap: 10px;
		width: min(calc(100vw - 32px), 24rem);
		transform: translateX(-50%);
		pointer-events: none;
	}

	.toast {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 12px 14px 12px 16px;
		background: var(--panel);
		color: var(--fg);
		border: 1px solid var(--line);
		border-left: 4px solid var(--accent);
		border-radius: 12px;
		box-shadow: 0 18px 48px color-mix(in srgb, var(--fg) 18%, transparent);
		font-family: var(--font-body);
		font-size: 0.98rem;
		line-height: 1.5;
		pointer-events: auto;
	}

	.toast-success {
		border-left-color: var(--success);
	}

	.toast-error {
		border-left-color: var(--danger);
	}

	.toast-message {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.toast-dismiss {
		flex: none;
		display: inline-grid;
		place-items: center;
		width: 28px;
		height: 28px;
		padding: 0;
		background: transparent;
		color: var(--muted);
		border: 0;
		border-radius: 8px;
		font-size: 1.25rem;
		line-height: 1;
		cursor: pointer;
	}

	.toast-dismiss:hover {
		background: color-mix(in srgb, var(--fg) 8%, transparent);
		color: var(--fg);
	}

	.toast-dismiss:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
