<script lang="ts">
	import { onMount } from 'svelte';
	import GeneratedVoices from '#lib/components/GeneratedVoices.svelte';
	import Volleyball from '#lib/components/Volleyball.svelte';
	import type { GeneratedVoice } from '../lib/types';

	const MIN_LOADING_MS = 650;

	type Character = {
		id: string;
		name: string;
		surname: string;
		title: string;
		number: string;
		year: string;
		role: string;
		image: string;
		accent: string;
		soft: string;
		quote: string;
		voice: string;
		stats: Array<{ label: string; value: number }>;
	};

	type Preset = { id: string; label: string; text: string };

	type VoiceOption = {
		id: string;
		kokoro_name: string;
		display_name: string;
		gender: string;
		language: string;
		accent: string;
		description: string;
		featured: boolean;
		engine: string;
		sort_order: number;
	};

	const fallbackVoices: VoiceOption[] = [
		{
			id: 'af_heart',
			kokoro_name: 'af_heart',
			display_name: 'Heart',
			gender: 'female',
			language: 'en-us',
			accent: 'US',
			description: 'warm, narrator',
			featured: true,
			engine: 'kokoro',
			sort_order: 10
		}
	];

	const roster: Character[] = [
		{
			id: 'asahi',
			name: 'ASAHI',
			surname: 'AZUMANE',
			title: 'THE ACE',
			number: '3',
			year: '3RD YEAR',
			role: 'WING SPIKER',
			image: '/characters/Asahi%20Azumane.svg',
			accent: '#2b8fe6',
			soft: '#9cd3ff',
			quote: 'Height is not the only thing that makes an ace.',
			voice: 'am_michael',
			stats: [
				{ label: 'POWER', value: 97 },
				{ label: 'SERVE', value: 93 },
				{ label: 'PRESSURE', value: 94 }
			]
		},
		{
			id: 'nishinoya',
			name: 'YU',
			surname: 'NISHINOYA',
			title: 'THE LIBERO',
			number: '4',
			year: '2ND YEAR',
			role: 'LIBERO',
			image: '/characters/nishinoya.svg',
			accent: '#f97316',
			soft: '#ffc38a',
			quote: 'Nothing hits the floor on my watch.',
			voice: 'am_puck',
			stats: [
				{ label: 'REACTION', value: 99 },
				{ label: 'RECEIVE', value: 98 },
				{ label: 'SPIRIT', value: 100 }
			]
		},
		{
			id: 'tobio',
			name: 'TOBIO',
			surname: 'KAGEYAMA',
			title: 'THE SETTER',
			number: '9',
			year: '1ST YEAR',
			role: 'SETTER',
			image: '/characters/Tobio%20Kageyama.svg',
			accent: '#4f8fff',
			soft: '#9dc0ff',
			quote: 'Give me one second. I will give you the perfect point.',
			voice: 'am_onyx',
			stats: [
				{ label: 'CONTROL', value: 99 },
				{ label: 'VISION', value: 96 },
				{ label: 'SERVE', value: 95 }
			]
		},
		{
			id: 'shoyo',
			name: 'SHOYO',
			surname: 'HINATA',
			title: 'THE DECOY',
			number: '10',
			year: '1ST YEAR',
			role: 'MIDDLE BLOCKER',
			image: '/characters/shoyo.svg',
			accent: '#ff6a00',
			soft: '#ffb066',
			quote: 'The ball is up. The moment is now.',
			voice: 'am_liam',
			stats: [
				{ label: 'JUMP', value: 100 },
				{ label: 'SPEED', value: 97 },
				{ label: 'STAMINA', value: 99 }
			]
		},
		{
			id: 'tsukishima',
			name: 'KEI',
			surname: 'TSUKISHIMA',
			title: 'THE BLOCKER',
			number: '11',
			year: '1ST YEAR',
			role: 'MIDDLE BLOCKER',
			image: '/characters/Tsukishima.svg',
			accent: '#eab308',
			soft: '#fef08a',
			quote: 'Read the set. Close the angle. Shut it down.',
			voice: 'bm_george',
			stats: [
				{ label: 'REACH', value: 98 },
				{ label: 'READ', value: 97 },
				{ label: 'CALM', value: 95 }
			]
		}
	];

	const presets: Preset[] = [
		{
			id: 'match-point',
			label: 'MATCH POINT',
			text: 'Match point. The gym goes silent, the ball hangs in the air, and the whole court holds its breath.'
		},
		{
			id: 'serve-ace',
			label: 'SERVE ACE',
			text: 'Top spin, straight down the line. That is an ace, and Karasuno is on the board!'
		},
		{
			id: 'quick-attack',
			label: 'QUICK ATTACK',
			text: 'Do not blink. The quick attack is already through the block and on the floor.'
		}
	];

	let text = $state(
		'Hello. This is Voice Forge speaking with a real neural voice. The quick brown fox jumps over the lazy dog.'
	);
	let voice = $state('af_heart');
	let voices = $state<VoiceOption[]>(fallbackVoices);
	let voiceLoading = $state(true);
	let mode = $state<'sync' | 'async'>('sync');
	let speed = $state(1.3);
	let status = $state('Ready for the opening serve');
	let isWorking = $state(false);
	let busyAction = $state<string | null>(null);
	let audioUrl = $state('');
	let duration = $state('');
	let generatedVoices = $state<GeneratedVoice[]>([]);
	let activeGeneratedId = $state<string | null>(null);
	let deletingId = $state<string | null>(null);
	let engineOnline = $state(true);
	let gpuPermits = $state<number | null>(null);
	let queueCapacity = $state<number | null>(null);
	let elapsedSeconds = $state(0);
	let isPlaying = $state(false);
	let errorMessage = $state('');
	let selectedId = $state('shoyo');
	let log = $state<Array<{ kind: 'info' | 'success' | 'error'; text: string; time: string }>>([
		{
			kind: 'info',
			text: 'Court systems connected. Awaiting your call.',
			time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
		}
	]);

	let activeCharacter = $derived(roster.find((character) => character.id === selectedId) ?? roster[0]);
	let activeVoice = $derived(voices.find((item) => item.id === voice));
	let activeGenerated = $derived(
		generatedVoices.find((item) => item.id === activeGeneratedId) ?? generatedVoices[0]
	);
	let voiceGroups = $derived.by(() => {
		const groups = new Map<string, VoiceOption[]>();
		for (const item of voices) {
			const label = `${item.language.toUpperCase()} · ${item.accent.toUpperCase()} · ${item.gender.toUpperCase()}`;
			const group = groups.get(label);
			if (group) group.push(item);
			else groups.set(label, [item]);
		}
		return [...groups.entries()].map(([label, items]) => ({ label, items }));
	});
	let rosterView = $derived(
		roster.map((character) => {
			const mappedVoice = voices.find((item) => item.id === character.voice);
			return {
				...character,
				selected: character.id === selectedId,
				loading: busyAction === `roster-${character.id}`,
				voiceName: mappedVoice?.display_name ?? character.voice,
				voiceId: mappedVoice?.kokoro_name ?? character.voice,
				voiceGender: mappedVoice?.gender ?? 'voice',
				voiceAccent: mappedVoice?.accent ?? 'KOKORO',
				voiceLanguage: mappedVoice?.language ?? 'auto'
			};
		})
	);
	let presetView = $derived(
		presets.map((preset) => ({
			...preset,
			loading: busyAction === `preset-${preset.id}`
		}))
	);

	onMount(async () => {
		try {
			const response = await fetch('/api/v1/health');
			if (!response.ok) throw new Error('offline');
			const health = await response.json();
			engineOnline = health.status === 'ok';
			gpuPermits = typeof health.gpu_permits === 'number' ? health.gpu_permits : null;
			queueCapacity = typeof health.queue_capacity === 'number' ? health.queue_capacity : null;
		} catch {
			engineOnline = false;
		}

		try {
			const response = await fetch('/api/v1/voices');
			if (!response.ok) throw new Error('voice catalog unavailable');
			const catalog = await response.json();
			if (Array.isArray(catalog) && catalog.length > 0) {
				voices = catalog;
				if (!voices.some((item) => item.id === voice)) voice = voices[0].id;
			}
		} catch {
			voices = fallbackVoices;
			voice = fallbackVoices[0].id;
		} finally {
			voiceLoading = false;
		}
	});

	function voiceLabel(id: string) {
		const found = voices.find((item) => item.id === id);
		return found ? `${found.display_name} (${found.kokoro_name})` : id;
	}

	function sleep(ms: number) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	function errorText(error: unknown, fallback: string) {
		const raw = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
		const clean = raw
			.replace(/<[^>]*>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim();
		return clean ? clean.slice(0, 240) : fallback;
	}

	function addLog(kind: 'info' | 'success' | 'error', message: string) {
		const time = new Date().toLocaleTimeString([], {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit'
		});
		log = [{ kind, text: message, time }, ...log].slice(0, 6);
	}

	function addGeneratedVoice(entry: Omit<GeneratedVoice, 'id' | 'filename' | 'createdAt'>) {
		const now = Date.now();
		const id = `clip-${now}-${Math.random().toString(36).slice(2, 8)}`;
		const item: GeneratedVoice = {
			...entry,
			id,
			filename: `voice-forge-${entry.voiceId}-${now}.wav`,
			createdAt: new Date(now).toISOString()
		};
		generatedVoices = [item, ...generatedVoices];
		activeGeneratedId = id;
		return item;
	}

	async function deleteGenerated(id: string) {
		if (deletingId) return;
		const item = generatedVoices.find((entry) => entry.id === id);
		if (!item) return;

		deletingId = id;
		const started = performance.now();
		try {
			if (item.remotePath) {
				const response = await fetch(item.remotePath, { method: 'DELETE' });
				if (!response.ok && response.status !== 404) {
					throw new Error(await response.text());
				}
			}

			const remaining = 420 - (performance.now() - started);
			if (remaining > 0) await sleep(remaining);

			const nextList = generatedVoices.filter((entry) => entry.id !== id);
			generatedVoices = nextList;
			URL.revokeObjectURL(item.audioUrl);

			if (activeGeneratedId === id || audioUrl === item.audioUrl) {
				const next = nextList[0];
				activeGeneratedId = next?.id ?? null;
				audioUrl = next?.audioUrl ?? '';
				duration = next?.latency ?? '';
				isPlaying = false;
			}
			addLog('info', `Deleted generated voice ${item.voiceLabel}.`);
		} catch (error) {
			addLog('error', error instanceof Error ? error.message : 'Could not delete generated voice.');
		} finally {
			deletingId = null;
		}
	}

	async function selectCharacter(character: Character) {
		if (isWorking) return;
		busyAction = `roster-${character.id}`;
		try {
			await sleep(520);
			selectedId = character.id;
			voice = character.voice;
			status = `${character.name} is on the court`;
			addLog(
				'info',
				`${character.name} ${character.surname} takes the ${character.title.toLowerCase()} slot · voice ${voiceLabel(character.voice)}.`
			);
		} finally {
			busyAction = null;
		}
	}

	async function synthesize(action = 'main') {
		if (busyAction) return;
		errorMessage = '';
		if (!text.trim()) {
			const message = 'The rally needs text before it can begin.';
			errorMessage = message;
			addLog('error', message);
			return;
		}
		if (mode === 'sync' && text.length > 800) {
			const message = 'Sync mode supports up to 800 characters.';
			errorMessage = message;
			addLog('error', message);
			return;
		}

		isWorking = true;
		busyAction = action;
		status = 'Taking the set…';
		addLog('info', 'Sending play to the Voice Forge engine.');
		const started = performance.now();
		elapsedSeconds = 0;
		const elapsedTimer = setInterval(() => {
			elapsedSeconds = (performance.now() - started) / 1000;
		}, 100);
		const requestedText = text;
		const requestedVoiceId = voice;
		const requestedMode = mode;
		const requestedSpeed = speed;
		const requestedCharacter = activeCharacter;
		const resultMeta = {
			voiceId: requestedVoiceId,
			voiceLabel: voiceLabel(requestedVoiceId),
			player: `${requestedCharacter.name} ${requestedCharacter.surname} #${requestedCharacter.number}`,
			text: requestedText,
			mode: requestedMode,
			speed: requestedSpeed
		};

		try {
			const response = await fetch('/api/v1/tts', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					voice_id: requestedVoiceId,
					text: requestedText,
					format: 'wav',
					mode: requestedMode,
					params: { speed: requestedSpeed }
				})
			});

			if (!response.ok) {
				throw new Error(await response.text());
			}

			if (requestedMode === 'sync') {
				const blob = await response.blob();
				const url = URL.createObjectURL(blob);
				const latency = `${((performance.now() - started) / 1000).toFixed(2)}s`;
				audioUrl = url;
				duration = latency;
				isPlaying = false;
				status = 'Point secured';
				addLog('success', `WAV received in ${latency}.`);
				addGeneratedVoice({
					...resultMeta,
					audioUrl: url,
					remotePath: null,
					latency
				});
			} else {
				const job = await response.json();
				status = 'Rally in progress';
				addLog('info', `Job ${job.job_id} queued.`);
				await waitForOutput(job.audio_url, started, resultMeta);
			}
		} catch (error) {
			const message = errorText(error, 'Unexpected API error.');
			errorMessage = message;
			status = 'Receive failed';
			addLog('error', message);
		} finally {
			// Keep the volleyball animation on screen long enough to read, even
			// when the CUDA backend returns a cached result almost instantly.
			const remaining = MIN_LOADING_MS - (performance.now() - started);
			if (remaining > 0) await sleep(remaining);
			clearInterval(elapsedTimer);
			isWorking = false;
			busyAction = null;
		}
	}

	async function waitForOutput(
		path: string,
		started: number,
		meta: Pick<GeneratedVoice, 'voiceId' | 'voiceLabel' | 'player' | 'text' | 'mode' | 'speed'>
	) {
		for (let attempt = 0; attempt < 60; attempt += 1) {
			const response = await fetch(path);
			if (response.ok) {
				const blob = await response.blob();
				const url = URL.createObjectURL(blob);
				const latency = `${((performance.now() - started) / 1000).toFixed(2)}s`;
				audioUrl = url;
				duration = latency;
				isPlaying = false;
				status = 'Point secured';
				addLog('success', `Async output ready in ${latency}.`);
				addGeneratedVoice({ ...meta, audioUrl: url, remotePath: path, latency });
				return;
			}
			await new Promise((resolve) => setTimeout(resolve, 500));
		}
		throw new Error('Timed out waiting for async audio.');
	}

	function playPreset(preset: Preset) {
		if (busyAction) return;
		text = preset.text;
		speed = 1.3;
		if (mode === 'async') mode = 'sync';
		synthesize(`preset-${preset.id}`);
	}
</script>

<svelte:head>
	<title>Voice Forge · Karasuno Court</title>
	<meta
		name="description"
		content="Voice Forge — a premium Karasuno-inspired neural speech console with character roster and live CUDA-powered synthesis."
	/>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@500;600;700;800;900&family=JetBrains+Mono:wght@500;700;800&family=Noto+Sans+JP:wght@700;900&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<main style="--accent: {activeCharacter.accent}; --accent-soft: {activeCharacter.soft}">
	<div class="manga-backdrop" aria-hidden="true">
		<div class="halftone"></div>
		<div class="bg-watermark">
			<span lang="ja">烏野</span>
			<strong>KARASUNO</strong>
		</div>
		<div class="speed-lines"></div>
	</div>
	<div class="noise" aria-hidden="true"></div>

	<header class="topbar">
		<a class="brand" href="#top" aria-label="Voice Forge home">
			<span class="crest">VF</span>
			<span class="brand-copy">
				<strong>VOICE FORGE</strong>
				<small>KARASUNO VOICE DIVISION</small>
			</span>
		</a>

		<nav class="nav-links" aria-label="Page sections">
			<a href="#court">COURT</a>
			<a href="#roster">ROSTER</a>
			<a href="#studio">SYNTHESIS</a>
		</nav>

		<div class={['system-pill', { offline: !engineOnline }]}>
			<i></i>
			<span>{engineOnline ? 'ENGINE ONLINE' : 'ENGINE STANDBY'}</span>
			{#if gpuPermits !== null}
				<em>GPU ×{gpuPermits}</em>
			{/if}
		</div>
	</header>

	<section class="hero" id="top">
		<div class="court-lines" aria-hidden="true"></div>
		<div class="hero-glow" aria-hidden="true"></div>

		<div class="hero-copy">
			<div class="eyebrow">
				<span class="live-dot"></span>
				VOICE FORGE <b>//</b> LIVE NEURAL SYNTHESIS
				<span class="eyebrow-kana" lang="ja" aria-hidden="true">声</span>
			</div>
			<p class="jp-accent" lang="ja" aria-hidden="true">声を、コートへ。</p>
			<h1>
				MAKE EVERY
				<span class="line-two"><em>WORD</em> COUNT.</span>
			</h1>
			<p class="intro">
				Kokoro-powered speech with the energy of a fifth-set rally. Pick a player, call your play,
				and send studio-grade voice over the net in under a second.
			</p>

			<div class="hero-actions">
				<a class="cta primary" href="#studio">JOIN THE RALLY <span>↗</span></a>
				<a class="cta ghost" href="#roster">MEET THE ROSTER <span>↓</span></a>
			</div>

			<div class="hero-stats">
				<div>
					<strong>82M</strong>
					<small>KOKORO PARAMS</small>
				</div>
				<div>
					<strong>24kHz</strong>
					<small>STUDIO WAV</small>
				</div>
				<div>
					<strong>CUDA</strong>
					<small>RTX ACCELERATED</small>
				</div>
				<div>
					<strong>&lt;1s</strong>
					<small>RTF · WARM</small>
				</div>
			</div>
		</div>

		<aside class="hero-card" aria-label="Featured player">
			<div class="hero-card-frame">
				<div class="card-sun" aria-hidden="true"></div>
				<img class="hero-char" src={activeCharacter.image} alt={`${activeCharacter.name} ${activeCharacter.surname}, ${activeCharacter.role}`} />
				<div class="hero-card-shadow" aria-hidden="true"></div>
				<span class="vertical-kanji" lang="ja" aria-hidden="true">烏野</span>
				<span class="giant-number">{activeCharacter.number}</span>
				<div class="hero-card-meta">
					<div class="hero-nameplate">
						<small>NOW ON COURT · #{activeCharacter.number}</small>
						<strong>{activeCharacter.name}</strong>
						<span class="hero-surname">{activeCharacter.surname}</span>
						<span>{activeCharacter.title} · {activeCharacter.role}</span>
					</div>
					<div class="mini-ball" aria-hidden="true">
						<Volleyball size={32} />
					</div>
				</div>
			</div>
			<div class="hero-card-tag">
				<span>#{activeCharacter.number}</span>
				<p>“{activeCharacter.quote}”</p>
			</div>
		</aside>
	</section>

	<div class="ticker" aria-hidden="true">
		<div class="ticker-track">
			{#each [1, 2] as _}
				<span><span lang="ja" aria-hidden="true">烏野高校</span> · KOKORO 82M</span><b>◆</b>
				<span>CUDA POWERED</span><b>◆</b>
				<span>KARASUNO COURT</span><b>◆</b>
				<span>SYNC + ASYNC</span><b>◆</b>
				<span>NEURAL SPEECH</span><b>◆</b>
				<span>FLY HIGH</span><b>◆</b>
			{/each}
		</div>
	</div>

	<section class="roster-section" id="roster">
		<div class="section-head">
			<div>
				<span class="section-index">01 / ROSTER <span lang="ja" aria-hidden="true">スパイク</span></span>
				<h2>CHOOSE YOUR <em>ACE.</em></h2>
			</div>
			<p>
				Five court personalities, one elite voice engine. Tap a player to load them into the
				starting lineup and shift the console colors to match their jersey.
			</p>
		</div>

		<div class="roster-grid">
			{#each rosterView as character, index}
				<div class="roster-entry" style="--i: {index}">
					<button
						class={['character-card', { selected: character.selected, loading: character.loading }]}
						style="--local: {character.accent}"
						onclick={() => selectCharacter(character)}
						disabled={isWorking || (busyAction !== null && !character.loading)}
						aria-pressed={character.selected}
						aria-busy={character.loading}
					>
						<div class="character-portrait">
							<span class="card-number">{character.number}</span>
							<img src={character.image} alt={`${character.name} ${character.surname}, ${character.role}`} />
							<div class="portrait-sheen" aria-hidden="true"></div>
							<span class="role-chip">{character.role}</span>
						</div>
						<div class="character-info">
							<div class="character-heading">
								<div>
									<small>PLAYER {String(index + 1).padStart(2, '0')} · #{character.number} · {character.year}</small>
									<strong>{character.name}</strong>
									<span class="surname">{character.surname}</span>
								</div>
								<span class="select-mark">
									{#if character.loading}
										<Volleyball size={20} />
									{:else if character.selected}
										ON COURT
									{:else}
										SELECT
									{/if}
								</span>
							</div>
							<div class="stat-list">
								{#each character.stats as stat}
									<div class="stat-row">
										<span>{stat.label}</span>
										<i><b style="width: {stat.value}%"></b></i>
										<em>{stat.value}</em>
									</div>
								{/each}
							</div>
							<div class="character-voice">
								<span>KOKORO VOICE</span>
								<strong>{character.voiceName}</strong>
								<small title={`${character.voiceId} · ${character.voiceGender} · ${character.voiceAccent} · ${character.voiceLanguage}`}>
									{character.voiceId} · {character.voiceGender} · {character.voiceAccent} · {character.voiceLanguage}
								</small>
							</div>
						</div>
					</button>
				</div>
			{/each}
		</div>
	</section>

	<section class="studio" id="studio">
		<div class="section-head compact">
			<div>
				<span class="section-index">02 / SYNTHESIS <span lang="ja" aria-hidden="true">声</span></span>
				<h2>CALL THE <em>PLAY.</em></h2>
			</div>
			<p>Write the script, set the tempo, and spike it through the engine. Every action button runs its own volleyball animation while the play is live.</p>
		</div>

		<div class="court">
			<div class="panel composer">
				<div class="panel-heading">
					<div>
						<span class="panel-id">01</span>
						<h3>Play script</h3>
					</div>
					<div class={['count', { over: text.length > 800 }]}>{text.length} / 800</div>
				</div>

				<label for="script">SCRIPT <span class="label-kana" lang="ja" aria-hidden="true">台本</span></label>
				<div class="textarea-wrap">
					<span class="clipboard-tag" aria-hidden="true">
						<span>VOICE CAPTION</span>
						<span lang="ja">台本</span>
					</span>
					<textarea id="script" bind:value={text} maxlength="4000" rows="7" placeholder="Type something worth saying…"></textarea>
					<span class="textarea-corner" aria-hidden="true"></span>
				</div>

				<div class="quick-label">QUICK SERVE</div>
				<div class="preset-row">
					{#each presetView as preset}
						<button
							class={['preset-btn', { loading: preset.loading }]}
							onclick={() => playPreset(preset)}
							disabled={busyAction !== null}
							aria-busy={preset.loading}
						>
							{#if preset.loading}
								<Volleyball size={18} />
								<span>SPIKING…</span>
							{:else}
								<span>{preset.label}</span>
								<em>↗</em>
							{/if}
						</button>
					{/each}
				</div>

				<div class="controls">
					<div class="field voice-field">
						<label for="voice">VOICE {#if voiceLoading}<em>LOADING…</em>{/if}</label>
						<select id="voice" bind:value={voice} disabled={busyAction !== null || voiceLoading}>
							{#each voiceGroups as group}
								<optgroup label={group.label}>
									{#each group.items as item}
										<option value={item.id}>
											{item.featured ? '★ ' : ''}{item.display_name} · {item.kokoro_name}{item.description ? ` — ${item.description}` : ''}
										</option>
									{/each}
								</optgroup>
							{/each}
						</select>
						{#if activeVoice}
							<span class="voice-meta">
								<b>{activeVoice.kokoro_name}</b>
								<i>{activeVoice.gender} · {activeVoice.language}</i>
								{activeVoice.description}
							</span>
						{/if}
					</div>
					<div class={['field mode-field', { async: mode === 'async' }]}>
						<label for="mode">MODE <b>{mode === 'sync' ? 'SYNC' : 'ASYNC'}</b></label>
						<select id="mode" bind:value={mode}>
							<option value="sync">Sync · direct WAV</option>
							<option value="async">Async · job queue</option>
						</select>
					</div>
					<div class="field speed">
						<label for="speed">PACE <b>{speed.toFixed(1)}×{speed === 1.3 ? ' · NORMAL' : ''}</b></label>
						<input id="speed" type="range" min="0.5" max="2" step="0.1" bind:value={speed} />
					</div>
				</div>

				<button
					class={['spike-btn', { loading: busyAction === 'main' }]}
					onclick={() => synthesize('main')}
					disabled={busyAction !== null}
					aria-busy={busyAction === 'main'}
				>
					{#if busyAction === 'main'}
						<span class="spike-flash" aria-hidden="true">SPIKE!</span>
					{/if}
					<span class="spike-copy">
						{#if busyAction === 'main'}
							<Volleyball size={26} />
							<span>
								<b>IN PLAY</b>
								<small>{activeCharacter.name} · {elapsedSeconds.toFixed(1)}s · {mode === 'async' ? 'ASYNC WAVE' : 'SYNC WAV'}</small>
							</span>
						{:else}
							<span>
								<b>SEND THE SPIKE</b>
								<small>SYNC · WAV · {speed.toFixed(1)}× PACE</small>
							</span>
						{/if}
					</span>
					<span class="spike-badge">{#if busyAction === 'main'}●{:else}↗{/if}</span>
				</button>
			</div>

			<div class="side-stack">
				<div class="panel scoreboard">
					<div class="panel-heading compact">
						<div>
							<span class="panel-id">02</span>
							<h3>Match board</h3>
						</div>
						<span class="set-badge">SET 5</span>
					</div>
					<div class="score-line">
						<div>
							<small>ENGINE</small>
							<strong>{isWorking ? 'LIVE' : 'READY'}</strong>
						</div>
						<div class="versus">VS</div>
						<div>
							<small>LATENCY</small>
							<strong>{isWorking ? `${elapsedSeconds.toFixed(1)}s` : duration || '—'}</strong>
						</div>
					</div>
					<div class="status-row">
						<span class={['status-dot', { busy: isWorking }]}></span>
						<p>{status}</p>
						{#if isWorking}
							<em class="elapsed-chip">{elapsedSeconds.toFixed(1)}s</em>
						{/if}
					</div>
					<div class="scoreboard-rows">
						<div class="score-row">
							<span>ACTIVE ACE</span>
							<strong>{activeCharacter.surname} #{activeCharacter.number}</strong>
							<em>{activeCharacter.title}</em>
						</div>
						<div class="score-row">
							<span>GPU</span>
							<strong>{engineOnline ? 'CUDA' : 'STANDBY'}</strong>
							<em>{gpuPermits !== null ? `×${gpuPermits} PERMITS` : 'PENDING'}</em>
						</div>
						<div class="score-row">
							<span>QUEUE</span>
							<strong>{queueCapacity !== null ? queueCapacity : '—'}</strong>
							<em>CAPACITY</em>
						</div>
					</div>
				</div>

				<div class="panel audio-panel">
					<div class="panel-heading compact">
						<div>
							<span class="panel-id">03</span>
							<h3>Playback</h3>
						</div>
						{#if audioUrl}
							<span class="ready-chip">READY</span>
						{/if}
					</div>
					{#if audioUrl}
						<div class="now-playing replay-card">
							<div class="disc" aria-hidden="true"><Volleyball size={38} /></div>
							<div class="replay-copy">
								<strong>VOICE FORGE OUTPUT</strong>
								<small>{activeCharacter.name} {activeCharacter.surname} · {duration}</small>
							</div>
							<div class={['reactive-bars', { playing: isPlaying }]} aria-hidden="true">
								{#each [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as bar}
									<i style="--bar: {bar}"></i>
								{/each}
							</div>
						</div>
						<audio
							controls
							src={audioUrl}
							onplay={() => (isPlaying = true)}
							onpause={() => (isPlaying = false)}
							onended={() => (isPlaying = false)}
						></audio>
						<a class="download" href={audioUrl} download={activeGenerated?.filename ?? 'voice-forge.wav'}>DOWNLOAD WAV <span>↓</span></a>
					{:else}
						<div class="empty-player">
							<div class="speech-bubble">
								<div class="play-icon" aria-hidden="true">▶</div>
								<div>
									<p>Ready for your serve</p>
									<small>WAV · 24 kHz · mono</small>
								</div>
							</div>
						</div>
					{/if}
				</div>

				<div class="panel rally-log">
					<div class="log-title">
						<span>RALLY FEED <span lang="ja" aria-hidden="true">実況</span></span>
						<em>LIVE</em>
					</div>
					<div class="log-list" aria-live="polite">
						{#each log as item}
							<div class="log-row {item.kind}">
								<span class="log-icon">{item.kind === 'success' ? '✓' : item.kind === 'error' ? '!' : '•'}</span>
								<div class="log-copy">
									<time>{item.time}</time>
									<p>{item.text}</p>
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>

		<GeneratedVoices
			items={generatedVoices}
			activeId={activeGeneratedId}
			deletingId={deletingId}
			onDelete={deleteGenerated}
		/>
	</section>

	{#if errorMessage}
		<div class="error-toast" role="alert" aria-live="assertive">
			<span class="error-toast-tag">FAULT!</span>
			<p>{errorMessage}</p>
			<button
				class="error-dismiss"
				type="button"
				onclick={() => (errorMessage = '')}
				aria-label="Dismiss error"
			>
				×
			</button>
		</div>
	{/if}

	<footer id="court">
		<div class="footer-brand">
			<span class="crest small">VF</span>
			<div>
				<strong>VOICE FORGE</strong>
				<small>KARASUNO COURT · NEURAL SPEECH CONTROL</small>
			</div>
		</div>
		<p>Kokoro 82M · ONNX Runtime CUDA 12 · SvelteKit + Axum</p>
	</footer>
</main>
