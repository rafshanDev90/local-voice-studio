import * as fs from 'node:fs';
import * as path from 'node:path';
import {
	importVoiceProject,
	type ImportSpec,
} from './lib/importer';
import {
	parseWavFile,
	syncRegistry,
	VISUALS_ROOT,
} from './lib/project-files';

const LIAM_TEXT =
	'Hello. This is Voice Forge speaking with a real neural voice. The quick brown fox jumps over the lazy dog.';
const MICHAEL_TEXT =
	'People said I was too slow to be an ace. They said the net was too high. But every spike I hit is proof: you do not need to be born great. You just keep swinging until the court learns your name.';

const liamSpec: ImportSpec = {
	title: 'Karasuno Voice Reel',
	timing: {tailSeconds: 0.8},
	content: {
		brand: 'VOICE FORGE',
		eyebrow: 'VISUAL FORGE // 16:9',
		series: 'KARASUNO VOICE SERIES',
		handle: '@voiceforge',
		cta: 'RENDER YOUR TAKE',
		footer: 'Kokoro Liam · 24 kHz WAV · 1.3× pace',
	},
	scenes: [
		{
			type: 'hook',
			start: 0,
			end: 1.6,
			kicker: 'KARASUNO // VOICE FORGE',
			title: 'HEAR YOUR\nVOICE FORGE',
			subtitle:
				'A manga-grade hype reel built from one real neural take.',
		},
		{
			type: 'waveform',
			start: 1.6,
			end: 4.4,
			kicker: 'LIVE AUDIO ANALYSIS',
			title: 'REAL WAVEFORM.\nREAL SPECTRUM.',
			subtitle:
				'Frame-accurate analysis of the generated 24 kHz voice file.',
		},
		{
			type: 'character',
			start: 4.4,
			end: 6.8,
			kicker: 'ROSTER // #10 // HINATA SHOYO',
			title: 'THE DECOY\nTAKES THE MIC',
			subtitle: 'Light, quick, and impossible to ignore.',
		},
		{
			type: 'end',
			start: 6.8,
			end: 8.225,
			kicker: 'VISUAL FORGE // 16:9',
			title: 'YOUR VOICE.\nYOUR FORGE.',
			subtitle: 'Swap the manifest or the TSX, then render it again.',
		},
	],
	captions: [
		{start: 0.25, end: 0.75, text: 'Hello.'},
		{start: 0.75, end: 1.95, text: 'This is Voice Forge', emphasis: 'Forge'},
		{start: 1.95, end: 2.7, text: 'speaking with a'},
		{start: 2.7, end: 3.75, text: 'real neural voice.', emphasis: 'neural'},
		{start: 4.2, end: 5.25, text: 'The quick brown fox', emphasis: 'quick'},
		{
			start: 5.25,
			end: 6.85,
			text: 'jumps over the lazy dog.',
			emphasis: 'lazy',
		},
	],
};

const michaelSpec: ImportSpec = {
	title: 'Karasuno Ace Short',
	timing: {tailSeconds: 0.5},
	content: {
		brand: 'VOICE FORGE',
		eyebrow: 'VISUAL FORGE // 9:16',
		series: 'KARASUNO VOICE SERIES',
		handle: '@voiceforge',
		cta: 'SEND IT TO THE FORGE',
		footer: 'Kokoro Michael · 24 kHz WAV · 1.3× pace',
	},
	scenes: [
		{
			type: 'hook',
			start: 0,
			end: 2.9,
			kicker: 'KARASUNO // #3 // ASAHI AZUMANE',
			title: 'THE ACE\nTHEY DOUBTED',
			subtitle: 'Height is not the only thing that makes an ace.',
		},
		{
			type: 'waveform',
			start: 2.9,
			end: 6.7,
			kicker: 'LIVE AUDIO ANALYSIS',
			title: 'HEAR THE\nDIFFERENCE',
			subtitle: 'Real neural speech, spectrum, and waveform in motion.',
		},
		{
			type: 'character',
			start: 6.7,
			end: 10.9,
			kicker: 'SCOUTING REPORT // ACE',
			title: 'POWER.\nPRESENCE.',
			subtitle: 'Height is not the only thing that makes an ace.',
		},
		{
			type: 'end',
			start: 10.9,
			end: 15.425,
			kicker: 'VISUAL FORGE // 9:16',
			title: 'SEND IT\nTO THE FORGE',
			subtitle: 'One voice, one WAV, one vertical cut.',
		},
	],
	captions: [
		{start: 0.42, end: 0.95, text: 'People said'},
		{start: 0.95, end: 1.85, text: 'I was too slow'},
		{start: 1.85, end: 3.12, text: 'to be an ace.', emphasis: 'ace'},
		{start: 3.6, end: 4.4, text: 'They said the net'},
		{start: 4.4, end: 5.38, text: 'was too high.'},
		{start: 5.9, end: 7.0, text: 'But every spike I hit'},
		{start: 7.0, end: 8.18, text: 'is proof:', emphasis: 'proof'},
		{start: 8.55, end: 9.3, text: 'You do not need'},
		{start: 9.3, end: 10.52, text: 'to be born great.', emphasis: 'great'},
		{
			start: 11.08,
			end: 12.2,
			text: 'You just keep swinging',
			emphasis: 'swinging',
		},
		{start: 12.2, end: 13.12, text: 'until the court'},
		{start: 13.12, end: 14.28, text: 'learns your name.', emphasis: 'name'},
	],
};

const seedPath = (name: string): string => path.join(VISUALS_ROOT, 'seeds', name);

const flagValue = (args: string[], flag: string): string | undefined => {
	const index = args.indexOf(flag);
	if (index === -1) return undefined;
	const value = args[index + 1];
	if (!value) {
		throw new Error(`Missing value for ${flag}`);
	}
	return value;
};

const main = () => {
	const args = process.argv.slice(2);
	if (args.includes('--help')) {
		console.log(
			'Usage: tsx scripts/create-demo-projects.ts [--liam-wav <path>] [--michael-wav <path>]',
		);
		return;
	}

	const liamWav = path.resolve(
		flagValue(args, '--liam-wav') ?? seedPath('demo-am_liam.wav'),
	);
	const michaelWav = path.resolve(
		flagValue(args, '--michael-wav') ?? seedPath('demo-am_michael.wav'),
	);

	for (const filePath of [liamWav, michaelWav]) {
		if (!fs.existsSync(filePath)) {
			throw new Error(
				`Demo seed WAV not found: ${filePath}\nGenerate a real take in Voice Forge and pass it with --liam-wav / --michael-wav (or place the files in visuals/seeds/).`,
			);
		}
	}

	const liamDuration = parseWavFile(liamWav).durationInSeconds;
	if (Math.abs(liamDuration - 7.425) > 0.02) {
		throw new Error(
			`Demo reel expects the 7.425s am_liam seed take; got ${liamDuration.toFixed(3)}s. The demo captions and scene cuts are authored for that exact clip.`,
		);
	}
	const michaelDuration = parseWavFile(michaelWav).durationInSeconds;
	if (Math.abs(michaelDuration - 14.925) > 0.02) {
		throw new Error(
			`Demo short expects the 14.925s am_michael seed take; got ${michaelDuration.toFixed(3)}s. The demo captions and scene cuts are authored for that exact clip.`,
		);
	}

	importVoiceProject({
		from: liamWav,
		slug: 'karasuno-voice-reel',
		template: 'hype-reel',
		playerId: 'shoyo',
		voiceId: 'am_liam',
		text: LIAM_TEXT,
		speed: 1.3,
		fps: 30,
		source: 'voice-forge-output',
		originalFile: 'demo-am_liam.wav',
		spec: liamSpec,
		force: true,
		sync: false,
	});

	importVoiceProject({
		from: michaelWav,
		slug: 'karasuno-ace-short',
		template: 'voice-short',
		playerId: 'asahi',
		voiceId: 'am_michael',
		text: MICHAEL_TEXT,
		speed: 1.3,
		fps: 30,
		source: 'voice-forge-output',
		originalFile: 'demo-am_michael.wav',
		spec: michaelSpec,
		force: true,
		sync: false,
	});

	syncRegistry();
};

try {
	main();
} catch (error) {
	console.error(`Demo setup failed: ${(error as Error).message}`);
	process.exitCode = 1;
}
