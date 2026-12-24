import {
	useWindowedAudioData,
	visualizeAudio,
	visualizeAudioWaveform,
} from '@remotion/media-utils';

export type VoiceAnalysis = {
	ready: boolean;
	spectrum: number[];
	waveform: number[];
	/** Whole-take waveform printed at the end card (not the local window). */
	voiceprint: number[];
	energy: number;
	progress: number;
	audioTime: number;
};

const EMPTY_SPECTRUM = new Array<number>(64).fill(0);
const EMPTY_WAVEFORM = new Array<number>(112).fill(0.5);

/**
 * Loads real WAV/MP3 analysis data around the current frame and derives
 * spectrum, waveform, whole-take voiceprint, overall progress, and a
 * normalized vocal energy value. `frame` is the composition frame; pass the
 * value from the template root so it stays absolute when composed.
 */
export const useVoiceAnalysis = ({
	src,
	frame,
	fps,
	durationInFrames,
	audioDurationInSeconds,
}: {
	src: string;
	frame: number;
	fps: number;
	durationInFrames: number;
	audioDurationInSeconds: number;
}): VoiceAnalysis => {
	const audioFrames = Math.max(1, Math.ceil(audioDurationInSeconds * fps));
	const analysisFrame = Math.max(0, Math.min(frame, audioFrames - 1));
	// Keep the whole take in window 0 so the end-card voiceprint is always
	// computed from the complete audio buffer with dataOffsetInSeconds = 0.
	const analysisWindowSeconds = Math.max(24, audioDurationInSeconds + 0.25);

	const {audioData, dataOffsetInSeconds} = useWindowedAudioData({
		src,
		frame: analysisFrame,
		fps,
		windowInSeconds: analysisWindowSeconds,
	});

	if (!audioData) {
		return {
			ready: false,
			spectrum: EMPTY_SPECTRUM,
			waveform: EMPTY_WAVEFORM,
			voiceprint: EMPTY_WAVEFORM,
			energy: 0,
			progress: Math.min(1, frame / Math.max(1, durationInFrames - 1)),
			audioTime: Math.min(audioDurationInSeconds, frame / fps),
		};
	}

	const spectrum = visualizeAudio({
		fps,
		frame: analysisFrame,
		audioData,
		numberOfSamples: 64,
		smoothing: true,
		dataOffsetInSeconds,
	});

	const waveform = visualizeAudioWaveform({
		fps,
		frame: analysisFrame,
		audioData,
		numberOfSamples: 112,
		windowInSeconds: 0.2,
		dataOffsetInSeconds,
		normalize: true,
	});

	// Whole-take print: sample the full clip from t=0 by centering the window
	// at the midpoint of the audio. Valid because the loaded window covers the
	// entire take starting at offset 0.
	const voiceprint = visualizeAudioWaveform({
		fps,
		frame: Math.max(1, Math.round((audioDurationInSeconds / 2) * fps)),
		audioData,
		numberOfSamples: 112,
		windowInSeconds: audioDurationInSeconds,
		dataOffsetInSeconds,
		normalize: true,
	});

	let waveformEnergy = 0;
	for (const value of waveform) {
		waveformEnergy += Math.abs(value - 0.5) * 2;
	}
	const energy = Math.min(1, (waveformEnergy / waveform.length) * 2.8);

	return {
		ready: true,
		spectrum,
		waveform,
		voiceprint,
		energy,
		progress: Math.min(1, frame / Math.max(1, durationInFrames - 1)),
		audioTime: Math.min(audioDurationInSeconds, frame / fps),
	};
};
