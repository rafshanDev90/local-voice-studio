import * as fs from 'node:fs';
import * as path from 'node:path';
import {
	validateProjectManifest,
	type ProjectManifest,
	type ProjectScene,
} from '../../src/lib/schema';
import {
	TEMPLATE_CONFIG,
	TEMPLATE_IDS,
	type TemplateId,
} from '../../src/lib/template-config';
import {
	PLAYERS,
	PLAYER_IDS,
	type Player,
	type PlayerId,
} from '../../src/theme/roster';
import {
	audioDiskPath,
	audioExists,
	parseWavFile,
	projectDirectory,
	projectJsonPath,
	PUBLIC_PROJECTS_DIR,
	roundSeconds,
	sha256File,
	syncRegistry,
} from './project-files';

type VoiceMeta = {
	name: string;
	description: string;
	language: string;
	accent: string;
	gender: string;
};

// Mirrors the five Karasuno roster voices from data/kokoro_voices.json.
export const ROSTER_VOICE_META: Record<string, VoiceMeta> = {
	am_michael: {
		name: 'Michael',
		description: 'deep, confident',
		language: 'en-us',
		accent: 'US',
		gender: 'male',
	},
	am_puck: {
		name: 'Puck',
		description: 'playful, quick',
		language: 'en-us',
		accent: 'US',
		gender: 'male',
	},
	am_onyx: {
		name: 'Onyx',
		description: 'deep, authoritative',
		language: 'en-us',
		accent: 'US',
		gender: 'male',
	},
	am_liam: {
		name: 'Liam',
		description: 'young, light',
		language: 'en-us',
		accent: 'US',
		gender: 'male',
	},
	bm_george: {
		name: 'George',
		description: 'classic, refined',
		language: 'en-gb',
		accent: 'UK',
		gender: 'male',
	},
};

export type ImportSpec = {
	title?: string;
	fps?: number;
	projectAccent?: string;
	content?: Partial<ProjectManifest['content']>;
	timing?: {tailSeconds?: number};
	scenes?: ProjectManifest['scenes'];
	captions?: ProjectManifest['captions'];
};

export type ImportVoiceOptions = {
	from: string;
	slug: string;
	text: string;
	playerId: PlayerId;
	template?: TemplateId;
	title?: string;
	voiceId?: string;
	voiceName?: string;
	voiceDescription?: string;
	language?: string;
	voiceAccent?: string;
	gender?: string;
	speed?: number;
	fps?: number;
	projectAccent?: string;
	tailSeconds?: number;
	source?: 'voice-forge-output' | 'imported';
	originalFile?: string;
	spec?: ImportSpec;
	force?: boolean;
	sync?: boolean;
	quiet?: boolean;
};

const humanizeSlug = (slug: string): string =>
	slug
		.split('-')
		.filter(Boolean)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(' ');

const round3 = (value: number): number => roundSeconds(value, 3);

export const buildDefaultScenes = ({
	template,
	totalSeconds,
	durationInSeconds,
	player,
	voiceName,
}: {
	template: TemplateId;
	totalSeconds: number;
	durationInSeconds: number;
	player: Player;
	voiceName: string;
}): ProjectScene[] => {
	const isLandscape = template === 'hype-reel';
	const ratios = [0, 0.26, 0.58, 0.82, 1];
	const cuts = ratios.map((ratio, index) => {
		if (index === 0) return 0;
		if (index === ratios.length - 1) return round3(totalSeconds);
		return round3(totalSeconds * ratio);
	});
	const endKicker = `VISUAL FORGE // ${isLandscape ? '16:9' : '9:16'}`;
	const hookCopy = isLandscape
		? `A manga-grade hype reel built from a real ${voiceName} take.`
		: `A vertical cut built from a real ${voiceName} take.`;

	return [
		{
			type: 'hook',
			start: cuts[0],
			end: cuts[1],
			kicker: `KARASUNO // ${player.title}`,
			title: 'HEAR YOUR\nVOICE FORGE',
			subtitle: hookCopy,
		},
		{
			type: 'waveform',
			start: cuts[1],
			end: cuts[2],
			kicker: 'LIVE AUDIO ANALYSIS',
			title: 'REAL WAVEFORM.\nREAL SPECTRUM.',
			subtitle: `${durationInSeconds.toFixed(2)} seconds of frame-accurate neural speech.`,
		},
		{
			type: 'character',
			start: cuts[2],
			end: cuts[3],
			kicker: `ROSTER // #${player.number} // ${player.name} ${player.surname}`,
			title: `${player.title}\nTAKES THE MIC`,
			subtitle: player.quote,
		},
		{
			type: 'end',
			start: cuts[3],
			end: cuts[4],
			kicker: endKicker,
			title: 'YOUR VOICE.\nYOUR FORGE.',
			subtitle: 'Edit the manifest or the TSX, then render it again.',
		},
	];
};

/**
 * Scaffold captions from plain text when no hand-timed cue sheet is supplied.
 * Word counts proportionally pace cues across the voice audio; replace with
 * real cue timings in the manifest whenever precise sync matters.
 */
export const buildDefaultCaptions = (
	text: string,
	durationInSeconds: number,
): ProjectManifest['captions'] => {
	const sentences = text
		.replace(/\s+/g, ' ')
		.trim()
		.split(/(?<=[.!?])\s+/)
		.filter(Boolean);
	const chunks: string[] = [];

	for (const sentence of sentences) {
		const words = sentence.split(' ');
		for (let index = 0; index < words.length; index += 5) {
			chunks.push(words.slice(index, index + 5).join(' '));
		}
	}

	if (chunks.length === 0) {
		throw new Error('Cannot build captions from empty text.');
	}

	const totalWords = chunks.reduce(
		(sum, chunk) => sum + chunk.split(' ').length,
		0,
	);
	const startAt = round3(Math.min(0.25, durationInSeconds * 0.04));
	const endAt = round3(
		Math.max(startAt + 0.1, durationInSeconds - Math.min(0.1, durationInSeconds * 0.02)),
	);
	const windowSeconds = endAt - startAt;
	let cumulativeWords = 0;

	return chunks.map((chunk, index) => {
		const chunkWords = chunk.split(' ').length;
		const startRatio = cumulativeWords / totalWords;
		cumulativeWords += chunkWords;
		const endRatio = cumulativeWords / totalWords;
		const start =
			index === 0 ? startAt : round3(startAt + windowSeconds * startRatio);
		const end =
			index === chunks.length - 1
				? endAt
				: round3(startAt + windowSeconds * endRatio);

		return {start, end, text: chunk};
	});
};

export const importVoiceProject = (
	options: ImportVoiceOptions,
): ProjectManifest => {
	const template = options.template ?? 'hype-reel';
	if (!TEMPLATE_IDS.includes(template)) {
		throw new Error(
			`Unknown template "${String(template)}". Use one of: ${TEMPLATE_IDS.join(', ')}`,
		);
	}
	if (!(PLAYER_IDS as readonly string[]).includes(options.playerId)) {
		throw new Error(
			`Unknown player "${String(options.playerId)}". Use one of: ${PLAYER_IDS.join(', ')}`,
		);
	}

	const player = PLAYERS[options.playerId];
	const spec = options.spec ?? {};
	const slug = options.slug;
	const manifestFile = projectJsonPath(slug);

	if (fs.existsSync(manifestFile) && !options.force) {
		throw new Error(
			`Project "${slug}" already exists. Re-run with --force to overwrite its manifest and audio.`,
		);
	}

	const fromPath = path.resolve(options.from);
	if (!fs.existsSync(fromPath)) {
		throw new Error(`Source WAV not found: ${fromPath}`);
	}

	const wav = parseWavFile(fromPath);
	const durationInSeconds = round3(wav.durationInSeconds);
	const sha256 = sha256File(fromPath);
	const voiceId = options.voiceId ?? player.voice;
	const meta =
		ROSTER_VOICE_META[voiceId] ??
		({
			name: voiceId,
			description: 'Kokoro neural voice',
			language: 'en-us',
			accent: 'US',
			gender: 'male',
		} satisfies VoiceMeta);
	const voiceName = options.voiceName ?? meta.name;
	const speed = options.speed ?? 1.3;
	const fps = options.fps ?? spec.fps ?? 30;
	const tailSeconds = round3(
		options.tailSeconds ??
			spec.timing?.tailSeconds ??
			TEMPLATE_CONFIG[template].defaultTailSeconds,
	);
	const totalSeconds = round3(durationInSeconds + tailSeconds);
	const title =
		options.title ?? spec.title ?? humanizeSlug(slug) ?? 'Untitled Take';
	const projectAccent = options.projectAccent ?? spec.projectAccent;
	const isLandscape = template === 'hype-reel';

	const defaultContent = {
		brand: 'VOICE FORGE',
		eyebrow: `VISUAL FORGE // ${isLandscape ? '16:9' : '9:16'}`,
		series: 'KARASUNO VOICE SERIES',
		handle: '@voiceforge',
		cta: 'RENDER YOUR TAKE',
		footer: `Kokoro ${voiceName} · ${Math.round(wav.sampleRate / 1000)} kHz WAV · ${speed.toFixed(1)}× pace`,
	};

	const audio = {
		src: `projects/${slug}/voice.wav`,
		voiceId,
		voiceName,
		...(options.voiceDescription !== undefined ||
		meta.description !== undefined
			? {voiceDescription: options.voiceDescription ?? meta.description}
			: {}),
		language: options.language ?? meta.language,
		accent: options.voiceAccent ?? meta.accent,
		gender: options.gender ?? meta.gender,
		speed,
		source: options.source ?? 'imported',
		originalFile: options.originalFile ?? path.basename(fromPath),
		text: options.text,
		durationInSeconds,
		sampleRate: wav.sampleRate,
		channels: wav.channels,
		bitsPerSample: wav.bitsPerSample,
		sha256,
	};

	const manifest = validateProjectManifest({
		version: 1,
		slug,
		title,
		template,
		fps,
		playerId: options.playerId,
		...(projectAccent ? {accent: projectAccent} : {}),
		audio,
		content: {...defaultContent, ...spec.content},
		timing: {tailSeconds},
		scenes:
			spec.scenes ??
			buildDefaultScenes({
				template,
				totalSeconds,
				durationInSeconds,
				player,
				voiceName,
			}),
		captions: spec.captions ?? buildDefaultCaptions(options.text, durationInSeconds),
	});

	const destination = audioDiskPath(manifest.audio.src);
	const sameFile = path.resolve(destination) === fromPath;

	fs.mkdirSync(PUBLIC_PROJECTS_DIR, {recursive: true});
	fs.mkdirSync(path.dirname(destination), {recursive: true});
	if (!sameFile) {
		fs.copyFileSync(fromPath, destination);
	}

	fs.mkdirSync(projectDirectory(slug), {recursive: true});
	fs.writeFileSync(
		manifestFile,
		`${JSON.stringify(manifest, null, '\t')}\n`,
	);

	if (!audioExists(manifest)) {
		throw new Error(`Audio copy failed: ${destination}`);
	}

	if (options.sync !== false) {
		syncRegistry({quiet: options.quiet});
	}

	if (!options.quiet) {
		console.log(
			`Imported "${slug}" (${template}) from ${path.basename(fromPath)}`,
		);
		console.log(
			`  audio: ${manifest.audio.src} — ${durationInSeconds.toFixed(3)}s, ${wav.sampleRate} Hz, ${wav.channels}ch, ${wav.bitsPerSample}-bit`,
		);
		console.log(
			`  video: ${totalSeconds.toFixed(3)}s total (tail ${tailSeconds}s), ${fps} fps`,
		);
		console.log(`  manifest: projects/${slug}/project.json`);
	}

	return manifest;
};
