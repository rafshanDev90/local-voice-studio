import * as fs from 'node:fs';
import * as path from 'node:path';
import {performance} from 'node:perf_hooks';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {getProjectDurationInFrames} from '../src/lib/composition';
import {TEMPLATE_CONFIG} from '../src/lib/template-config';
import {
	audioDiskPath,
	compositionIdForSlug,
	loadProjectManifest,
	PUBLIC_DIR,
	syncRegistry,
	VISUALS_ROOT,
} from './lib/project-files';

const OUT_DIR = path.join(VISUALS_ROOT, 'out');

const formatDuration = (ms: number): string => `${(ms / 1000).toFixed(2)}s`;
const formatMb = (bytes: number): string => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

const usage = `Usage:
  npm run project:render -- <slug> [<slug> ...] [options]
  npm run project:render -- --all [options]

Options:
  --frame <n>        Render a single PNG still at frame n (out/<slug>-fNNNN.png)
  --out <path>       Override output path (single project only)
  --crf <n>          H.264 CRF quality (default 18)
  --concurrency <n>  Render concurrency (default 1)
  --all              Render every project in the registry
  --help             Show this help
`;

type CliOptions = {
	slugs: string[];
	all: boolean;
	frame?: number;
	out?: string;
	crf: number;
	concurrency: number;
	help: boolean;
};

const parseCli = (argv: string[]): CliOptions => {
	const options: CliOptions = {
		slugs: [],
		all: false,
		crf: 18,
		concurrency: 1,
		help: false,
	};

	const readValue = (index: number, flag: string): string => {
		const value = argv[index + 1];
		if (value === undefined || value.startsWith('--')) {
			throw new Error(`Missing value for ${flag}`);
		}
		return value;
	};

	for (let index = 0; index < argv.length; index++) {
		const arg = argv[index];
		if (arg === '--help') {
			options.help = true;
		} else if (arg === '--all') {
			options.all = true;
		} else if (arg === '--frame') {
			const raw = readValue(index, arg);
			index++;
			const frame = Number(raw);
			if (!Number.isInteger(frame) || frame < 0) {
				throw new Error(`--frame must be a non-negative integer (got "${raw}")`);
			}
			options.frame = frame;
		} else if (arg === '--out') {
			options.out = path.resolve(readValue(index, arg));
			index++;
		} else if (arg === '--crf') {
			const raw = readValue(index, arg);
			index++;
			const crf = Number(raw);
			if (!Number.isFinite(crf) || crf < 0 || crf > 51) {
				throw new Error(`--crf must be between 0 and 51 (got "${raw}")`);
			}
			options.crf = crf;
		} else if (arg === '--concurrency') {
			const raw = readValue(index, arg);
			index++;
			const concurrency = Number(raw);
			if (!Number.isInteger(concurrency) || concurrency < 1) {
				throw new Error(`--concurrency must be a positive integer (got "${raw}")`);
			}
			options.concurrency = concurrency;
		} else if (arg.startsWith('--')) {
			throw new Error(`Unknown option ${arg}`);
		} else {
			options.slugs.push(arg);
		}
	}

	return options;
};

const main = async () => {
	let options: CliOptions;
	try {
		options = parseCli(process.argv.slice(2));
	} catch (error) {
		console.error(`${(error as Error).message}\n\n${usage}`);
		process.exitCode = 1;
		return;
	}

	if (options.help) {
		console.log(usage);
		return;
	}

	const registry = syncRegistry({quiet: true}).projects;
	const availableSlugs = registry.map((project) => project.slug);

	const selectedSlugs = options.all ? availableSlugs : options.slugs;
	if (selectedSlugs.length === 0) {
		throw new Error(
			`Choose a project slug or pass --all. Available: ${availableSlugs.join(', ') || '(none — import a project first)'}`,
		);
	}
	if (options.all && options.slugs.length > 0) {
		throw new Error('Do not combine --all with explicit slugs');
	}
	if (options.out && selectedSlugs.length > 1) {
		throw new Error('--out can only be used with a single project');
	}

	const uniqueSlugs = [...new Set(selectedSlugs)];
	const projects = uniqueSlugs.map((slug) => {
		if (!availableSlugs.includes(slug)) {
			throw new Error(
				`Unknown project "${slug}". Available: ${availableSlugs.join(', ')}`,
			);
		}
		const manifest = loadProjectManifest(slug);
		const audioFile = audioDiskPath(manifest.audio.src);
		if (!fs.existsSync(audioFile)) {
			throw new Error(
				`Missing audio for "${slug}" at public/${manifest.audio.src}. Import the WAV again (e.g. npm run project:import -- --from <wav> --slug ${slug} ... --force) or run npm run project:demo.`,
			);
		}
		return {slug, manifest, compositionId: compositionIdForSlug(slug)};
	});

	fs.mkdirSync(OUT_DIR, {recursive: true});

	console.log(
		`Visual Forge render — ${projects.length} project${projects.length === 1 ? '' : 's'}: ${projects.map((project) => project.slug).join(', ')}`,
	);

	const bundleStarted = performance.now();
	const serveUrl = await bundle({
		entryPoint: path.join(VISUALS_ROOT, 'src', 'index.ts'),
		rootDir: VISUALS_ROOT,
		publicDir: PUBLIC_DIR,
		webpackOverride: (config) => config,
	});
	const bundleMs = performance.now() - bundleStarted;
	console.log(`Bundle: ${formatDuration(bundleMs)}`);

	for (const project of projects) {
		const {slug, manifest, compositionId} = project;
		const template = TEMPLATE_CONFIG[manifest.template];
		const expectedFrames = getProjectDurationInFrames(manifest);

		const composition = await selectComposition({
			serveUrl,
			id: compositionId,
			inputProps: {},
		});

		if (
			composition.width !== template.width ||
			composition.height !== template.height ||
			composition.fps !== manifest.fps ||
			composition.durationInFrames !== expectedFrames
		) {
			throw new Error(
				`Composition metadata mismatch for "${slug}": got ${composition.width}x${composition.height}@${composition.fps}fps/${composition.durationInFrames}f, expected ${template.width}x${template.height}@${manifest.fps}fps/${expectedFrames}f`,
			);
		}

		const started = performance.now();

		if (options.frame !== undefined) {
			if (options.frame >= composition.durationInFrames) {
				throw new Error(
					`Frame ${options.frame} is outside "${slug}" (0–${composition.durationInFrames - 1})`,
				);
			}
			const output =
				options.out ??
				path.join(
					OUT_DIR,
					`${slug}-f${String(options.frame).padStart(4, '0')}.png`,
				);
			await renderStill({
				composition,
				serveUrl,
				frame: options.frame,
				output,
				imageFormat: 'png',
				inputProps: {},
				overwrite: true,
			});
			const elapsed = performance.now() - started;
			const stats = fs.statSync(output);
			console.log(
				`Still ${slug} frame ${options.frame}/${composition.durationInFrames - 1} (${composition.width}x${composition.height}): ${path.relative(VISUALS_ROOT, output)} — ${formatMb(stats.size)} in ${formatDuration(elapsed)}`,
			);
			continue;
		}

		const output =
			options.out ?? path.join(OUT_DIR, `${slug}.mp4`);
		let lastLoggedBucket = -1;
		await renderMedia({
			composition,
			serveUrl,
			codec: 'h264',
			audioCodec: 'aac',
			pixelFormat: 'yuv420p',
			crf: options.crf,
			concurrency: options.concurrency,
			overwrite: true,
			outputLocation: output,
			inputProps: {},
			onProgress: ({progress}) => {
				const bucket = Math.floor(progress * 10);
				if (bucket > lastLoggedBucket || progress === 1) {
					lastLoggedBucket = bucket;
					console.log(
						`  ${slug}: ${String(Math.min(100, Math.round(progress * 100))).padStart(3, ' ')}%`,
					);
				}
			},
		});
		const elapsed = performance.now() - started;
		const stats = fs.statSync(output);
		console.log(
			`Rendered ${slug} (${composition.width}x${composition.height}, ${composition.durationInFrames}f @ ${composition.fps}fps): ${path.relative(VISUALS_ROOT, output)} — ${formatMb(stats.size)} in ${formatDuration(elapsed)}`,
		);
	}

	const maxRssMb = process.resourceUsage().maxRSS / 1024;
	console.log(`Peak RSS: ${maxRssMb.toFixed(1)} MB`);
};

main().catch((error) => {
	console.error(`Render failed: ${(error as Error).message}`);
	process.exitCode = 1;
});
