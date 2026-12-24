<script lang="ts">
	let text = $state(
		'Hello. This is Voice Forge speaking with a real neural voice. The quick brown fox jumps over the lazy dog.'
	);
	let voice = $state('demo');
	let mode = $state<'sync' | 'async'>('sync');
	let speed = $state(1);
	let status = $state('Ready');
	let isWorking = $state(false);
	let audioUrl = $state('');
	let duration = $state('');
	let log = $state<Array<{ kind: 'info' | 'success' | 'error'; text: string }>>([
		{ kind: 'info', text: 'Court systems connected. Awaiting your call.' }
	]);

	function addLog(kind: 'info' | 'success' | 'error', message: string) {
		log = [{ kind, text: message }, ...log].slice(0, 5);
	}

	async function synthesize() {
		if (!text.trim()) {
			addLog('error', 'The rally needs text before it can begin.');
			return;
		}
		if (mode === 'sync' && text.length > 800) {
			addLog('error', 'Sync mode supports up to 800 characters.');
			return;
		}

		isWorking = true;
		status = 'Taking the set…';
		addLog('info', 'Sending play to the Voice Forge engine.');
		const started = performance.now();

		try {
			if (audioUrl) {
				URL.revokeObjectURL(audioUrl);
				audioUrl = '';
			}

			const response = await fetch('/api/v1/tts', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					voice_id: voice,
					text,
					format: 'wav',
					mode,
					params: { speed }
				})
			});

			if (!response.ok) {
				throw new Error(await response.text());
			}

			if (mode === 'sync') {
				const blob = await response.blob();
				audioUrl = URL.createObjectURL(blob);
				duration = `${((performance.now() - started) / 1000).toFixed(2)}s`;
				status = 'Point secured';
				addLog('success', `WAV received in ${duration}.`);
			} else {
				const job = await response.json();
				status = 'Rally in progress';
				addLog('info', `Job ${job.job_id} queued.`);
				await waitForOutput(job.audio_url);
			}
		} catch (error) {
			status = 'Receive failed';
			addLog('error', error instanceof Error ? error.message : 'Unexpected API error.');
	} finally {
			isWorking = false;
		}
	}

	async function waitForOutput(path: string) {
		for (let attempt = 0; attempt < 60; attempt += 1) {
			const response = await fetch(path);
			if (response.ok) {
				const blob = await response.blob();
				audioUrl = URL.createObjectURL(blob);
				status = 'Point secured';
				addLog('success', 'Async output is ready.');
				return;
			}
			await new Promise((resolve) => setTimeout(resolve, 500));
		}
		throw new Error('Timed out waiting for async audio.');
	}
</script>

<svelte:head>
	<title>Voice Forge · Karasuno Court</title>
</svelte:head>

<main>
	<nav>
		<div class="brand">
			<div class="crest">VF</div>
			<div>
				<strong>VOICE FORGE</strong>
				<span>NEURAL SPEECH CONTROL</span>
			</div>
		</div>
		<div class="system"><i></i> ENGINE ONLINE</div>
	</nav>

	<section class="hero">
		<div class="hero-copy">
			<p class="eyebrow">COURT 01 · LIVE SYNTHESIS</p>
			<h1>MAKE EVERY<br /><em>WORD</em> COUNT.</h1>
			<p class="intro">Direct Kokoro-powered speech from a focused, high-energy match-day console.</p>
		</div>
		<div class="ball" aria-hidden="true">
			<div class="ball-core">
				<span></span><span></span><span></span>
			</div>
		</div>
	</section>

	<section class="court">
		<div class="panel composer">
			<div class="panel-heading">
				<div>
					<span>01</span>
					<h2>Call the play</h2>
				</div>
				<div class="count">{text.length} / 800</div>
			</div>

			<label for="script">SCRIPT</label>
			<textarea id="script" bind:value={text} maxlength="4000" rows="7"></textarea>

			<div class="controls">
				<div class="field">
					<label for="voice">VOICE</label>
					<select id="voice" bind:value={voice}>
						<option value="demo">Demo · af_heart</option>
					</select>
				</div>
				<div class="field">
					<label for="mode">MODE</label>
					<select id="mode" bind:value={mode}>
						<option value="sync">Sync · direct WAV</option>
						<option value="async">Async · job queue</option>
					</select>
				</div>
				<div class="field speed">
					<label for="speed">PACE <b>{speed.toFixed(1)}×</b></label>
					<input id="speed" type="range" min="0.5" max="1.5" step="0.1" bind:value={speed} />
				</div>
			</div>

			<button class={isWorking ? 'loading' : ''} onclick={synthesize} disabled={isWorking}>
				<span>{isWorking ? 'IN PLAY' : 'SEND THE SPIKE'}</span>
				<b>↗</b>
			</button>
		</div>

		<div class="side-stack">
			<div class="panel scoreboard">
				<div class="score-title">SYNTHESIS STATUS</div>
				<div class="score-line">
					<div><small>ENGINE</small><strong>{isWorking ? 'LIVE' : 'READY'}</strong></div>
					<div class="versus">VS</div>
					<div><small>LATENCY</small><strong>{duration || '—'}</strong></div>
				</div>
				<div class="status">{status}</div>
			</div>

			<div class="panel audio-panel">
				<div class="panel-heading compact">
					<div><span>02</span><h2>Playback</h2></div>
				</div>
				{#if audioUrl}
					<audio controls src={audioUrl}></audio>
					<a class="download" href={audioUrl} download="voice-forge.wav">Download WAV ↓</a>
				{:else}
					<div class="empty-player">
						<div class="play-icon">▶</div>
						<p>Audio lands here</p>
					</div>
				{/if}
			</div>

			<div class="panel rally-log">
				<div class="log-title">RALLY FEED</div>
				{#each log as item}
					<div class="log-row {item.kind}">
						<span>{item.kind === 'success' ? '✓' : item.kind === 'error' ? '!' : '•'}</span>
						<p>{item.text}</p>
					</div>
				{/each}
			</div>
		</div>
	</section>
</main>
