import * as crypto from 'node:crypto';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
	validateProjectManifest,
	type ProjectManifest,
} from '../../src/lib/schema';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

export const VISUALS_ROOT = path.resolve(SCRIPT_DIR, '..', '..');
export const PROJECTS_DIR = path.join(VISUALS_ROOT, 'projects');
export const PUBLIC_DIR = path.join(VISUALS_ROOT, 'public');
export const PUBLIC_PROJECTS_DIR = path.join(PUBLIC_DIR, 'projects');
export const REGISTRY_PATH = path.join(
	VISUALS_ROOT,
	'src',
	'projects',
	'registry.ts',
);

export const roundSeconds = (value: number, digits = 3): number => {
	const factor = 10 ** digits;
	return Math.round(value * factor) / factor;
};

export const compositionIdForSlug = (slug: string): string =>
	`Project-${slug}`;

export type WavInfo = {
	durationInSeconds: number;
	sampleRate: number;
	channels: number;
	bitsPerSample: number;
	encoding: 'pcm' | 'float';
	dataBytes: number;
};

/**
 * Minimal RIFF/WAVE parser for import-time verification. Supports PCM (1)
 * and IEEE float (3), which covers Kokoro/Voice Forge WAV outputs.
 */
export const parseWavFile = (filePath: string): WavInfo => {
	const buffer = fs.readFileSync(filePath);

	if (
		buffer.length < 12 ||
		buffer.toString('ascii', 0, 4) !== 'RIFF' ||
		buffer.toString('ascii', 8, 12) !== 'WAVE'
	) {
		throw new Error(
			`Not a RIFF/WAVE file: ${filePath}. Export or generate a .wav file first.`,
		);
	}

	let offset = 12;
	let fmt:
		| {
				audioFormat: number;
				channels: number;
				sampleRate: number;
				byteRate: number;
				blockAlign: number;
				bitsPerSample: number;
		  }
		| null = null;
	let dataBytes: number | null = null;

	while (offset + 8 <= buffer.length) {
		const chunkId = buffer.toString('ascii', offset, offset + 4);
		const chunkSize = buffer.readUInt32LE(offset + 4);
		const bodyStart = offset + 8;

		if (chunkId === 'fmt ') {
			if (chunkSize < 16 || bodyStart + 16 > buffer.length) {
				throw new Error(`Invalid fmt chunk in WAV file: ${filePath}`);
			}
			fmt = {
				audioFormat: buffer.readUInt16LE(bodyStart),
				channels: buffer.readUInt16LE(bodyStart + 2),
				sampleRate: buffer.readUInt32LE(bodyStart + 4),
				byteRate: buffer.readUInt32LE(bodyStart + 8),
				blockAlign: buffer.readUInt16LE(bodyStart + 12),
				bitsPerSample: buffer.readUInt16LE(bodyStart + 14),
			};
		} else if (chunkId === 'data') {
			dataBytes = Math.min(chunkSize, buffer.length - bodyStart);
		}

		offset = bodyStart + chunkSize + (chunkSize % 2);
	}

	if (!fmt) {
		throw new Error(`WAV file is missing a fmt chunk: ${filePath}`);
	}
	if (dataBytes === null) {
		throw new Error(`WAV file is missing a data chunk: ${filePath}`);
	}
	if (fmt.audioFormat !== 1 && fmt.audioFormat !== 3) {
		throw new Error(
			`Unsupported WAV encoding (format ${fmt.audioFormat}) in ${filePath}. Use PCM or IEEE float WAV.`,
		);
	}
	if (
		!fmt.sampleRate ||
		!fmt.channels ||
		!fmt.byteRate ||
		!fmt.bitsPerSample
	) {
		throw new Error(`Invalid audio format fields in WAV file: ${filePath}`);
	}

	const durationInSeconds = dataBytes / fmt.byteRate;
	if (!Number.isFinite(durationInSeconds) || durationInSeconds <= 0) {
		throw new Error(`WAV file has no playable audio data: ${filePath}`);
	}

	return {
		durationInSeconds: roundSeconds(durationInSeconds, 6),
		sampleRate: fmt.sampleRate,
		channels: fmt.channels,
		bitsPerSample: fmt.bitsPerSample,
		encoding: fmt.audioFormat === 3 ? 'float' : 'pcm',
		dataBytes,
	};
};

export const sha256File = (filePath: string): string =>
	crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

export const projectDirectory = (slug: string): string =>
	path.join(PROJECTS_DIR, slug);

export const projectJsonPath = (slug: string): string =>
	path.join(projectDirectory(slug), 'project.json');

export const audioDiskPath = (src: string): string =>
	path.join(PUBLIC_DIR, src);

export const audioExists = (manifest: ProjectManifest): boolean =>
	fs.existsSync(audioDiskPath(manifest.audio.src));

export type LoadedProject = {
	slug: string;
	manifest: ProjectManifest;
	manifestPath: string;
	audioReady: boolean;
};

export const loadProjectManifest = (slug: string): ProjectManifest => {
	const filePath = projectJsonPath(slug);
	if (!fs.existsSync(filePath)) {
		throw new Error(
			`Project "${slug}" was not found at ${path.relative(VISUALS_ROOT, filePath)}`,
		);
	}

	let parsed: unknown;
	try {
		parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
	} catch (error) {
		throw new Error(
			`Could not parse ${path.relative(VISUALS_ROOT, filePath)}: ${(error as Error).message}`,
		);
	}

	const manifest = validateProjectManifest(parsed);
	if (manifest.slug !== slug) {
		throw new Error(
			`Project folder "${slug}" does not match manifest slug "${manifest.slug}" in ${path.relative(VISUALS_ROOT, filePath)}`,
		);
	}

	return manifest;
};

export const listProjects = (): LoadedProject[] => {
	if (!fs.existsSync(PROJECTS_DIR)) {
		return [];
	}

	return fs
		.readdirSync(PROJECTS_DIR, {withFileTypes: true})
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.filter((slug) => fs.existsSync(projectJsonPath(slug)))
		.sort((a, b) => a.localeCompare(b))
		.map((slug) => {
			const manifest = loadProjectManifest(slug);
			return {
				slug,
				manifest,
				manifestPath: `projects/${slug}/project.json`,
				audioReady: audioExists(manifest),
			};
		});
};

const renderRegistrySource = (projects: LoadedProject[]): string => {
	const importLines = projects.map(
		(project, index) =>
			`import project${index} from '../../${project.manifestPath}';`,
	);
	const entries = projects
		.map((project, index) => {
			return [
				'\t{',
				`\t\tslug: '${project.slug}',`,
				`\t\tcompositionId: '${compositionIdForSlug(project.slug)}',`,
				`\t\tmanifest: project${index} as unknown as ProjectManifest,`,
				`\t\tmanifestPath: '${project.manifestPath}',`,
				'\t},',
			].join('\n');
		})
		.join('\n');

	return [
		'// AUTO-GENERATED by scripts/sync-registry.ts. Do not edit by hand.',
		'// Regenerate with: npm run project:sync',
		"import type {ProjectManifest} from '../lib/schema';",
		...importLines,
		'',
		'export type RegisteredProject = {',
		'\tslug: string;',
		'\tcompositionId: string;',
		'\tmanifest: ProjectManifest;',
		'\tmanifestPath: string;',
		'};',
		'',
		'export const PROJECT_REGISTRY: RegisteredProject[] = [',
		entries,
		'];',
		'',
	].join('\n');
};

export const syncRegistry = ({
	check = false,
	quiet = false,
}: {
	check?: boolean;
	quiet?: boolean;
} = {}): {
	projects: LoadedProject[];
	changed: boolean;
	missingAudio: string[];
} => {
	const projects = listProjects();
	const missingAudio = projects
		.filter((project) => !project.audioReady)
		.map((project) => project.slug);
	const source = renderRegistrySource(projects);
	const current = fs.existsSync(REGISTRY_PATH)
		? fs.readFileSync(REGISTRY_PATH, 'utf8')
		: '';
	const changed = source !== current;

	if (check) {
		if (changed) {
			throw new Error(
				'src/projects/registry.ts is out of date. Run: npm run project:sync',
			);
		}
	} else if (changed) {
		fs.mkdirSync(path.dirname(REGISTRY_PATH), {recursive: true});
		fs.writeFileSync(REGISTRY_PATH, source);
	}

	if (!quiet) {
		const action = check
			? 'Registry is up to date'
			: changed
				? 'Synced registry'
				: 'Registry unchanged';
		console.log(
			`${action}: ${projects.length} project${projects.length === 1 ? '' : 's'} -> ${path.relative(VISUALS_ROOT, REGISTRY_PATH)}`,
		);
		for (const slug of missingAudio) {
			const manifest = projects.find((project) => project.slug === slug)
				?.manifest;
			console.warn(
				`  warning: audio missing for "${slug}" at public/${manifest?.audio.src ?? '?'} (re-import the WAV to render it)`,
			);
		}
	}

	return {projects, changed, missingAudio};
};
