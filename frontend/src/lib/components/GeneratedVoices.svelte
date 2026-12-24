<script lang="ts">
	import Volleyball from '#lib/components/Volleyball.svelte';
	import type { GeneratedVoice } from '../types';

	let {
		items,
		activeId,
		deletingId,
		onDelete
	}: {
		items: GeneratedVoice[];
		activeId: string | null;
		deletingId: string | null;
		onDelete: (id: string) => void;
	} = $props();

	function timeLabel(value: string) {
		const date = new Date(value);
		if (Number.isNaN(date.getTime())) return '';
		return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	}
</script>

<section class="panel generated-panel" aria-label="Generated voices">
	<div class="panel-heading compact">
		<div>
			<span class="panel-id">04</span>
			<h3>Generated voices</h3>
		</div>
		<span class="generated-count">{items.length} {items.length === 1 ? 'CLIP' : 'CLIPS'}</span>
	</div>

	{#if items.length === 0}
		<div class="generated-empty">
			<Volleyball size={28} />
			<div>
				<strong>NO GENERATED VOICES YET</strong>
				<p>Your synthesized clips will appear here with download and delete controls.</p>
			</div>
		</div>
	{:else}
		<div class="generated-grid">
			{#each items as item, index}
				<article class={['generated-card', { active: item.id === activeId }]}>
					<div class="generated-top">
						<div>
							<small>CLIP {String(items.length - index).padStart(2, '0')} · {timeLabel(item.createdAt)}</small>
							<strong>{item.voiceLabel}</strong>
							<span>{item.player}</span>
						</div>
						<b class={['generated-tag', item.mode]}>{item.mode.toUpperCase()}</b>
					</div>

					<p class="generated-text">{item.text}</p>

					<div class="generated-meta">
						<span>{item.speed.toFixed(1)}× PACE</span>
						<span>{item.latency}</span>
					</div>

					<audio controls preload="metadata" src={item.audioUrl} aria-label={`Play ${item.voiceLabel} clip`}></audio>

					<div class="generated-actions">
						<a class="gen-action download" href={item.audioUrl} download={item.filename}>
							<span>DOWNLOAD</span>
							<em>↓</em>
						</a>
						<button
							class="gen-action delete"
							type="button"
							onclick={() => onDelete(item.id)}
							disabled={deletingId !== null}
							aria-busy={deletingId === item.id}
						>
							{#if deletingId === item.id}
								<Volleyball size={16} />
								<span>DELETING…</span>
							{:else}
								<span>DELETE</span>
								<em>×</em>
							{/if}
						</button>
					</div>
				</article>
			{/each}
		</div>
	{/if}
</section>

<style>
	.generated-panel {
		margin-top: 18px;
		padding: 20px;
		overflow: hidden;
		border-top-color: color-mix(in srgb, var(--accent) 35%, var(--line));
	}

	.generated-panel::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0;
		width: 170px;
		height: 3px;
		background: var(--accent);
		clip-path: polygon(0 0, 100% 0, calc(100% - 8px) 100%, 0 100%);
		pointer-events: none;
	}

	.generated-count {
		padding: 4px 7px;
		border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
		color: var(--accent);
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 7px;
		font-weight: 800;
		letter-spacing: 0.16em;
		white-space: nowrap;
	}

	.generated-empty {
		min-height: 108px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 14px;
		padding: 20px;
		border: 1px solid #2f2f38;
		border-left: 3px solid color-mix(in srgb, var(--accent) 55%, transparent);
		background:
			radial-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1.1px) 0 0 / 11px 11px,
			rgba(255, 255, 255, 0.015);
		color: #747480;
		text-align: left;
	}

	.generated-empty strong {
		display: block;
		color: #d6d6dd;
		font-family: 'Anton', Impact, sans-serif;
		font-size: 16px;
		font-weight: 400;
		letter-spacing: 0.09em;
	}

	.generated-empty p {
		margin: 4px 0 0;
		font-size: 13px;
		font-weight: 500;
		line-height: 1.35;
	}

	.generated-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
		gap: 12px;
	}

	.generated-card {
		position: relative;
		padding: 15px;
		background: linear-gradient(160deg, #141418, #0b0b0e);
		border: 1px solid #2d2d35;
		transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
	}

	.generated-card::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 2px;
		background: #3b3b45;
		transition: background 0.2s ease;
	}

	.generated-card:hover {
		border-color: #444450;
		transform: translateY(-1px);
	}

	.generated-card.active {
		border-color: color-mix(in srgb, var(--accent) 60%, transparent);
		box-shadow: 0 10px 30px color-mix(in srgb, var(--accent) 10%, transparent);
	}

	.generated-card.active::before {
		background: var(--accent);
	}

	.generated-top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 10px;
	}

	.generated-top small,
	.generated-top strong,
	.generated-top span {
		display: block;
	}

	.generated-top small {
		color: #70707c;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 6.5px;
		font-weight: 700;
		letter-spacing: 0.16em;
	}

	.generated-top strong {
		margin-top: 5px;
		color: #f1ede6;
		font-family: 'Anton', Impact, sans-serif;
		font-size: 19px;
		font-weight: 400;
		letter-spacing: 0.06em;
		line-height: 1;
	}

	.generated-top span {
		margin-top: 4px;
		color: #9898a5;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 7px;
		font-weight: 700;
		letter-spacing: 0.12em;
	}

	.generated-tag {
		flex: none;
		padding: 4px 6px;
		border: 1px solid #393943;
		color: #9d9daa;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 6.5px;
		font-weight: 800;
		letter-spacing: 0.14em;
	}

	.generated-tag.async {
		border-color: color-mix(in srgb, var(--accent) 45%, transparent);
		color: var(--accent);
	}

	.generated-text {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
		min-height: 36px;
		margin: 12px 0 10px;
		color: #a5a5b1;
		font-size: 13.5px;
		font-weight: 500;
		line-height: 1.35;
	}

	.generated-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin-bottom: 9px;
		color: #7e7e8a;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 6.5px;
		font-weight: 700;
		letter-spacing: 0.13em;
	}

	.generated-card audio {
		display: block;
		width: 100%;
		height: 34px;
		filter: sepia(0.2) saturate(1.2);
	}

	.generated-actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 7px;
		margin-top: 10px;
	}

	.gen-action {
		min-height: 34px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		padding: 0 9px;
		background: transparent;
		border: 1px solid #33333d;
		color: #c9c9d4;
		text-decoration: none;
		font-family: 'JetBrains Mono', ui-monospace, monospace;
		font-size: 7px;
		font-weight: 800;
		letter-spacing: 0.13em;
		cursor: pointer;
		transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
	}

	.gen-action em {
		font-style: normal;
		font-size: 12px;
		line-height: 1;
	}

	.gen-action.download {
		justify-content: space-between;
		border-color: color-mix(in srgb, var(--accent) 40%, transparent);
		color: var(--accent);
	}

	.gen-action.download:hover {
		background: var(--accent);
		color: #09090b;
	}

	.gen-action.delete:hover:not(:disabled) {
		background: rgba(255, 98, 98, 0.12);
		border-color: #ff6262;
		color: #ff7d7d;
	}

	.gen-action.delete:disabled {
		cursor: wait;
		opacity: 0.55;
	}

	.gen-action.delete[aria-busy='true'] {
		justify-content: center;
		border-color: var(--accent);
		color: var(--accent);
		opacity: 1;
	}

	@media (max-width: 680px) {
		.generated-panel {
			padding: 14px;
		}

		.generated-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
