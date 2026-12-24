#!/usr/bin/env node
// Programmatic render probe: bundle once, select the composition, render
// H.264 + AAC MP4 with the same pipeline the Director render service will use.

import fs from 'node:fs';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {createProbeAudio, PROBE_AUDIO_PATH} from './create-probe-audio.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'out');
const OUTPUT_PATH = path.join(OUT_DIR, 'phase0-probe-programmatic.mp4');
const COMPOSITION_ID = 'Phase0Probe';
const INPUT_PROPS = {};

const formatDuration = (ms) => `${(ms / 1000).toFixed(2)}s`;
const formatMb = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

fs.mkdirSync(OUT_DIR, {recursive: true});
createProbeAudio(PROBE_AUDIO_PATH);

console.log('Programmatic Remotion probe');
console.log(`Entry point: ${path.relative(ROOT, path.join(ROOT, 'src/index.ts'))}`);

const bundleStarted = performance.now();
const serveUrl = await bundle({
	entryPoint: path.join(ROOT, 'src', 'index.ts'),
	rootDir: ROOT,
	publicDir: path.join(ROOT, 'public'),
	webpackOverride: (config) => config,
});
const bundleMs = performance.now() - bundleStarted;
console.log(`Bundle: ${formatDuration(bundleMs)}`);

const composition = await selectComposition({
	serveUrl,
	id: COMPOSITION_ID,
	inputProps: INPUT_PROPS,
});
console.log(
	`Composition: ${composition.id} ${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationInFrames} frames`,
);

let lastLoggedPercent = -10;
const renderStarted = performance.now();
await renderMedia({
	composition,
	serveUrl,
	codec: 'h264',
	audioCodec: 'aac',
	pixelFormat: 'yuv420p',
	crf: 18,
	concurrency: 1,
	overwrite: true,
	outputLocation: OUTPUT_PATH,
	inputProps: INPUT_PROPS,
	onProgress: ({progress}) => {
		const percent = Math.floor(progress * 100);
		if (percent >= lastLoggedPercent + 10 || percent === 100) {
			lastLoggedPercent = percent;
			console.log(`Render progress: ${String(percent).padStart(3, ' ')}%`);
		}
	},
});
const renderMs = performance.now() - renderStarted;
const stats = fs.statSync(OUTPUT_PATH);
const maxRssMb = process.resourceUsage().maxRSS / 1024;

console.log(`Output: ${path.relative(ROOT, OUTPUT_PATH)}`);
console.log(`Output size: ${formatMb(stats.size)}`);
console.log(`Bundle time: ${formatDuration(bundleMs)}`);
console.log(`Render time: ${formatDuration(renderMs)}`);
console.log(`Total time: ${formatDuration(bundleMs + renderMs)}`);
console.log(`Node max RSS: ${maxRssMb.toFixed(1)} MB`);
