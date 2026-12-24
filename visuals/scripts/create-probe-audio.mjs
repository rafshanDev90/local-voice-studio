#!/usr/bin/env node
// Generates a deterministic 24 kHz mono 16-bit WAV probe that matches the
// sample format emitted by Voice Forge, so Phase 0 exercises the real audio
// import/encode path. Generated files live under public/media/audio/ (ignored).

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const SAMPLE_RATE = 24_000;
const DURATION_SECONDS = 3;
const CHANNELS = 1;
const BITS_PER_SAMPLE = 16;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const PROBE_AUDIO_PATH = path.join(
	ROOT,
	'public',
	'media',
	'audio',
	'phase0-probe.wav',
);

export const createProbeAudio = (outputPath = PROBE_AUDIO_PATH) => {
	const sampleCount = SAMPLE_RATE * DURATION_SECONDS;
	const bytesPerSample = BITS_PER_SAMPLE / 8;
	const dataSize = sampleCount * CHANNELS * bytesPerSample;
	const buffer = Buffer.alloc(44 + dataSize);

	buffer.write('RIFF', 0);
	buffer.writeUInt32LE(36 + dataSize, 4);
	buffer.write('WAVE', 8);
	buffer.write('fmt ', 12);
	buffer.writeUInt32LE(16, 16);
	buffer.writeUInt16LE(1, 20); // PCM
	buffer.writeUInt16LE(CHANNELS, 22);
	buffer.writeUInt32LE(SAMPLE_RATE, 24);
	buffer.writeUInt32LE(SAMPLE_RATE * CHANNELS * bytesPerSample, 28);
	buffer.writeUInt16LE(CHANNELS * bytesPerSample, 32);
	buffer.writeUInt16LE(BITS_PER_SAMPLE, 34);
	buffer.write('data', 36);
	buffer.writeUInt32LE(dataSize, 40);

	const notes = [196, 246.94, 293.66, 392];

	for (let index = 0; index < sampleCount; index++) {
		const time = index / SAMPLE_RATE;
		const noteIndex = Math.min(
			notes.length - 1,
			Math.floor((time / DURATION_SECONDS) * notes.length),
		);
		const noteStart = (noteIndex / notes.length) * DURATION_SECONDS;
		const noteEnd = ((noteIndex + 1) / notes.length) * DURATION_SECONDS;
		const localTime = time - noteStart;
		const noteLength = noteEnd - noteStart;
		const attack = Math.min(1, localTime / 0.035);
		const release = Math.min(1, (noteLength - localTime) / 0.11);
		const envelope = Math.max(0, attack * release);
		const vibrato = 1 + 0.008 * Math.sin(2 * Math.PI * 5.2 * time);
		const frequency = notes[noteIndex] * vibrato;
		const phase = 2 * Math.PI * frequency * time;
		const sample =
			envelope *
			(0.42 * Math.sin(phase) +
				0.14 * Math.sin(phase * 2) +
				0.06 * Math.sin(phase * 3));
		const clamped = Math.max(-1, Math.min(1, sample));
		buffer.writeInt16LE(Math.round(clamped * 32767), 44 + index * 2);
	}

	fs.mkdirSync(path.dirname(outputPath), {recursive: true});
	fs.writeFileSync(outputPath, buffer);
	return outputPath;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const outputPath = createProbeAudio();
	console.log(`Created ${path.relative(ROOT, outputPath)}`);
}
