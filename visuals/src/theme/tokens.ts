export const COLORS = {
	ink: '#08080a',
	inkSoft: '#0d0d12',
	panel: '#111114',
	panelRaised: '#17171d',
	paper: '#f6f1e8',
	muted: '#9a9aa5',
	orange: '#ff6a00',
	orangeSoft: '#ffb066',
	orangeDeep: '#c93f00',
	line: 'rgba(246, 241, 232, 0.16)',
	lineStrong: 'rgba(246, 241, 232, 0.32)',
} as const;

export const FONTS = {
	display: "'Anton', Impact, sans-serif",
	body: "'Barlow Condensed', 'Arial Narrow', sans-serif",
	mono: "'JetBrains Mono', 'DejaVu Sans Mono', monospace",
	jp: "'Noto Sans CJK JP', 'Noto Sans JP', sans-serif",
} as const;

export const CLAMP = {
	extrapolateLeft: 'clamp',
	extrapolateRight: 'clamp',
} as const;

export const withAlpha = (hex: string, alpha: number): string => {
	const normalized = hex.replace('#', '');
	const value =
		normalized.length === 3
			? normalized
					.split('')
					.map((char) => char + char)
					.join('')
			: normalized;
	const number = Number.parseInt(value, 16);
	const red = (number >> 16) & 255;
	const green = (number >> 8) & 255;
	const blue = number & 255;
	return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
};
