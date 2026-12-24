import type {CaptionCue} from './schema';

export const secondsToFrames = (seconds: number, fps: number): number =>
	Math.round(seconds * fps);

export const fitTitleSize = (
	text: string,
	maxWidth: number,
	maxSize: number,
	minSize = 64,
): number => {
	const lines = text.split('\n');
	const longest = Math.max(...lines.map((line) => line.length), 1);
	// Anton is a condensed display face; 0.52em is a conservative estimate
	// that keeps long titles inside their column without measuring the font.
	const size = Math.floor(maxWidth / (longest * 0.52));
	return Math.max(minSize, Math.min(maxSize, size));
};

export const formatTimecode = (seconds: number): string => {
	const safe = Math.max(0, seconds);
	const minutes = Math.floor(safe / 60);
	const remainder = safe - minutes * 60;
	const wholeSeconds = Math.floor(remainder);
	const tenths = Math.floor((remainder - wholeSeconds) * 10);
	return `${String(minutes).padStart(2, '0')}:${String(wholeSeconds).padStart(2, '0')}.${tenths}`;
};

export const getActiveCaption = (
	captions: CaptionCue[],
	timeSeconds: number,
): CaptionCue | undefined =>
	captions.find(
		(cue) => timeSeconds >= cue.start && timeSeconds < cue.end,
	);
