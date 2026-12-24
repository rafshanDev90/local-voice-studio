import * as fs from 'node:fs';
import * as path from 'node:path';
import {fileURLToPath} from 'node:url';
import type {PlayerId} from '../src/theme/roster';
import type {TemplateId} from '../src/lib/template-config';
import {
	importVoiceProject,
	type ImportSpec,
} from './lib/importer';

const BOOLEAN_FLAGS = new Set(['force', 'no-sync', 'help']);
const VALUE_FLAGS = new Set([
	'from',
	'slug',
	'template',
	'title',
	'player',
	'voice-id',
	'voice-name',
	'voice-description',
	'language',
	'voice-accent',
	'gender',
	'speed',
	'fps',
	'text',
	'text-file',
	'project-accent',
	'tail',
	'source',
	'original-file',
	'spec',
]);

const usage = `Usage:
  npm run project:import -- --from <wav> --slug <slug> --player <id> --text "<script>" [options]

Required:
  --from <path>            Real WAV file (PCM/float) to import
  --slug <slug>            Lowercase project slug, e.g. karasuno-voice-reel
  --player <id>            asahi | nishinoya | tobio | shoyo | tsukishima
  --text "<script>"        Exact spoken text (or use --text-file <path>)

Options:
  --template <id>          hype-reel (16:9, default) | voice-short (9:16)
  --title <text>           Project display title
  --voice-id <kokoro_id>   Defaults to the player's roster voice
  --voice-name <name>      Kokoro display name (auto-filled for roster voices)
  --voice-description <s>  Voice timbre description
  --language <code>        e.g. en-us, en-gb
  --voice-accent <US|UK>   Audio accent metadata (not the video accent color)
  --gender <value>         Voice metadata
  --speed <n>              Synthesis pace metadata (default 1.3, normal pace)
  --fps <n>                Frames per second (default 30)
  --tail <seconds>         Outro tail after the voice ends
  --project-accent <#hex>  Override the player's roster accent color
  --source <kind>          voice-forge-output | imported (default imported)
  --original-file <name>   Original Voice Forge output filename metadata
  --spec <path>            JSON file with content/scenes/captions/timing overrides
  --force                  Overwrite an existing project
  --no-sync                Skip regenerating src/projects/registry.ts
  --help                   Show this help
`;

const parseArgs = (argv: string[]) => {
	const flags: Record<string, string | true> = {};

	for (let index = 0; index < argv.length; index++) {
		const arg = argv[index];
		if (!arg.startsWith('--')) {
			throw new Error(
				`Unexpected argument "${arg}". Use --flags only; run with --help for usage.`,
			);
		}
		const key = arg.slice(2);
		if (BOOLEAN_FLAGS.has(key)) {
			flags[key] = true;
			continue;
		}
		if (!VALUE_FLAGS.has(key)) {
			throw new Error(`Unknown option --${key}. Run with --help for usage.`);
		}
		const value = argv[index + 1];
		if (value === undefined || value.startsWith('--')) {
			throw new Error(`Missing value for --${key}`);
		}
		flags[key] = value;
		index++;
	}

	return {flags};
};

const requiredString = (
	flags: Record<string, string | true>,
	key: string,
): string => {
	const value = flags[key];
	if (typeof value !== 'string' || value.length === 0) {
		throw new Error(`Missing required option --${key}`);
	}
	return value;
};

const optionalNumber = (
	flags: Record<string, string | true>,
	key: string,
): number | undefined => {
	const value = flags[key];
	if (value === undefined) return undefined;
	if (typeof value !== 'string') {
		throw new Error(`--${key} requires a numeric value`);
	}
	const parsed = Number(value);
	if (!Number.isFinite(parsed)) {
		throw new Error(`--${key} must be a number (got "${value}")`);
	}
	return parsed;
};

const optionalString = (
	flags: Record<string, string | true>,
	key: string,
): string | undefined => {
	const value = flags[key];
	if (value === undefined) return undefined;
	if (typeof value !== 'string') {
		throw new Error(`--${key} requires a value`);
	}
	return value;
};

const main = () => {
	const {flags} = parseArgs(process.argv.slice(2));
	if (flags.help) {
		console.log(usage);
		return;
	}

	const from = requiredString(flags, 'from');
	const slug = requiredString(flags, 'slug');
	const playerId = requiredString(flags, 'player') as PlayerId;
	const template = (optionalString(flags, 'template') ?? 'hype-reel') as TemplateId;
	const textFile = optionalString(flags, 'text-file');
	const text =
		typeof flags.text === 'string'
			? flags.text
			: textFile
				? fs.readFileSync(path.resolve(textFile), 'utf8').trim()
				: '';
	if (!text) {
		throw new Error('Provide the spoken script with --text "<script>" or --text-file <path>');
	}

	const specPath = optionalString(flags, 'spec');
	let spec: ImportSpec | undefined;
	if (specPath) {
		spec = JSON.parse(fs.readFileSync(path.resolve(specPath), 'utf8')) as ImportSpec;
	}

	const source = optionalString(flags, 'source');
	if (source && source !== 'voice-forge-output' && source !== 'imported') {
		throw new Error('--source must be "voice-forge-output" or "imported"');
	}

	importVoiceProject({
		from,
		slug,
		text,
		playerId,
		template,
		title: optionalString(flags, 'title'),
		voiceId: optionalString(flags, 'voice-id'),
		voiceName: optionalString(flags, 'voice-name'),
		voiceDescription: optionalString(flags, 'voice-description'),
		language: optionalString(flags, 'language'),
		voiceAccent: optionalString(flags, 'voice-accent'),
		gender: optionalString(flags, 'gender'),
		speed: optionalNumber(flags, 'speed'),
		fps: optionalNumber(flags, 'fps'),
		projectAccent: optionalString(flags, 'project-accent'),
		tailSeconds: optionalNumber(flags, 'tail'),
		source: source as 'voice-forge-output' | 'imported' | undefined,
		originalFile: optionalString(flags, 'original-file'),
		spec,
		force: flags.force === true,
		sync: flags['no-sync'] !== true,
	});
};

const isCliEntry =
	process.argv[1] !== undefined &&
	path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCliEntry) {
	try {
		main();
	} catch (error) {
		console.error(`\nImport failed: ${(error as Error).message}`);
		process.exitCode = 1;
	}
}
