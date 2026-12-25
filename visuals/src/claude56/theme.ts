import {Easing, interpolate, spring, type SpringConfig} from 'remotion';

export const C = {
	ink: '#141413',
	inkSoft: '#1E1D1A',
	inkLine: '#2B2925',
	paper: '#F0EEE6',
	card: '#FAF9F5',
	white: '#FBF9F4',
	clay: '#D97757',
	clayDeep: '#B85C3E',
	claySoft: '#EDB7A2',
	opus: '#5E7D68',
	opusLight: '#A8CDB4',
	sonnet: '#3F7FC4',
	sonnetLight: '#8ABCF2',
	muted: '#6B675F',
	line: '#DAD5C9',
	green: '#63A577',
	greenBright: '#8FD3A4',
	red: '#E1856C',
	amber: '#D9A441',
} as const;

export const FONT = {
	serif: "'Instrument Serif', Georgia, 'Times New Roman', serif",
	sans: "'Inter', system-ui, -apple-system, sans-serif",
	mono: "'JetBrains Mono', ui-monospace, monospace",
} as const;

export const FPS = 30;

export const CLAMP = {
	extrapolateLeft: 'clamp',
	extrapolateRight: 'clamp',
} as const;

export const seg = (
	f: number,
	start: number,
	end: number,
	from = 0,
	to = 1,
	easing: (input: number) => number = Easing.out(Easing.cubic),
): number =>
	interpolate(f, [start, end], [from, to], {...CLAMP, easing});

/** Eased 0-1 progress between two frames. */
export const progress = (
	f: number,
	start: number,
	end: number,
	easing: (input: number) => number = Easing.inOut(Easing.cubic),
): number => seg(f, start, end, 0, 1, easing);

/** Spring pop starting at `start`; returns 0 before start. */
export const pop = (
	f: number,
	start: number,
	config: Partial<SpringConfig> = {},
): number =>
	f < start
		? 0
		: spring({
				frame: f - start,
				fps: FPS,
				config: {damping: 17, stiffness: 150, mass: 0.7, ...config},
			});

/** Standard staggered rise-in: opacity + translateY (px). */
export const rise = (
	f: number,
	start: number,
	distance = 26,
	duration = 16,
): {opacity: number; transform: string} => {
	const p = seg(f, start, start + duration, 0, 1);
	return {
		opacity: p,
		transform: `translateY(${(1 - p) * distance}px)`,
	};
};

/** Text typed between start/end frames. */
export const typedText = (
	text: string,
	f: number,
	start: number,
	end: number,
): string => {
	const chars = Math.round(seg(f, start, end, 0, text.length, Easing.linear));
	return text.slice(0, Math.max(0, Math.min(text.length, chars)));
};

/** Blinking block cursor: on for the first 16 of every 30 frames. */
export const cursorVisible = (globalFrame: number): boolean =>
	globalFrame % 30 < 16;
