import {Easing, interpolate, spring, type SpringConfig} from 'remotion';

export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const TOTAL = 450;

export const C = {
	bg: '#050B13',
	bg2: '#081526',
	panel: 'rgba(11,26,44,0.82)',
	white: '#F3F8FF',
	muted: '#8FA7C2',
	dim: '#5D7692',
	cyan: '#38E1FF',
	cyanDeep: '#0EA5E9',
	blue: '#557CFF',
	amber: '#FFB84D',
	coral: '#FF6B4A',
	green: '#65F0C0',
} as const;

export const FONT = {
	display: "'Anton', Impact, 'Arial Narrow', sans-serif",
	condensed: "'Barlow Condensed', 'Arial Narrow', sans-serif",
	mono: "'JetBrains Mono', ui-monospace, monospace",
	sans: "'Inter', system-ui, -apple-system, sans-serif",
} as const;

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
): number => interpolate(f, [start, end], [from, to], {...CLAMP, easing});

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
				config: {damping: 15, stiffness: 130, mass: 0.7, ...config},
			});

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const mix = (a: number, b: number, p: number): number => a + (b - a) * p;
