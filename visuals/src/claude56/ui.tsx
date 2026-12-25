import type {CSSProperties, FC, ReactNode} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, FONT} from './theme';

export const MEDIA = 'media/claude-5-6/';

export const ClaudeSpark: FC<{size?: number; style?: CSSProperties}> = ({
	size = 22,
	style,
}) => (
	<Img
		src={staticFile(`${MEDIA}claude-icon.svg`)}
		style={{width: size, height: size, display: 'block', ...style}}
	/>
);

/** Clean warm-paper backdrop with faint hairline grid + vignette. */
export const PaperStage: FC<{children?: ReactNode; style?: CSSProperties}> = ({
	children,
	style,
}) => (
	<AbsoluteFill
		style={{
			backgroundColor: C.paper,
			color: C.ink,
			overflow: 'hidden',
			...style,
		}}
	>
		<AbsoluteFill
			style={{
				backgroundImage: `radial-gradient(1200px 700px at 72% 8%, rgba(255,255,255,0.72), transparent 65%), radial-gradient(900px 600px at 8% 96%, rgba(217,119,87,0.08), transparent 70%), linear-gradient(rgba(20,20,19,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(20,20,19,0.045) 1px, transparent 1px)`,
				backgroundSize: '100% 100%, 100% 100%, 64px 64px, 64px 64px',
			}}
		/>
		{children}
	</AbsoluteFill>
);

/** Deep-ink backdrop with warm coral glow + perspective-ish grid. */
export const InkStage: FC<{children?: ReactNode; style?: CSSProperties}> = ({
	children,
	style,
}) => (
	<AbsoluteFill
		style={{
			backgroundColor: C.ink,
			color: C.white,
			overflow: 'hidden',
			...style,
		}}
	>
		<AbsoluteFill
			style={{
				backgroundImage: `radial-gradient(900px 600px at 82% 18%, rgba(217,119,87,0.16), transparent 68%), radial-gradient(800px 600px at 6% 92%, rgba(94,125,104,0.18), transparent 70%), linear-gradient(rgba(250,249,245,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(250,249,245,0.045) 1px, transparent 1px)`,
				backgroundSize: '100% 100%, 100% 100%, 72px 72px, 72px 72px',
			}}
		/>
		{children}
	</AbsoluteFill>
);

/** Small mono kicker, used above headlines and in stage corners. */
export const Kicker: FC<{
	children: ReactNode;
	color?: string;
	size?: number;
	style?: CSSProperties;
}> = ({children, color = C.clayDeep, size = 15, style}) => (
	<div
		style={{
			fontFamily: FONT.mono,
			fontWeight: 600,
			fontSize: size,
			letterSpacing: '0.18em',
			textTransform: 'uppercase',
			color,
			whiteSpace: 'nowrap',
			...style,
		}}
	>
		{children}
	</div>
);

/** Tiny top-corner dateline used on full-bleed stages. */
export const Dateline: FC<{left?: string; right?: string; dark?: boolean}> = ({
	left,
	right,
	dark = false,
}) => {
	const color = dark ? 'rgba(250,249,245,0.82)' : 'rgba(20,20,19,0.72)';
	const bg = dark ? 'rgba(20,20,19,0.55)' : 'rgba(250,249,245,0.82)';
	return (
		<>
			{left ? (
				<div
					style={{
						position: 'absolute',
						top: 42,
						left: 48,
						zIndex: 30,
						display: 'flex',
						alignItems: 'center',
						gap: 10,
						padding: '9px 16px',
						borderRadius: 999,
						background: bg,
						backdropFilter: 'blur(10px)',
						border: `1px solid ${dark ? 'rgba(250,249,245,0.16)' : 'rgba(20,20,19,0.08)'}`,
					}}
				>
					<ClaudeSpark size={15} />
					<span
						style={{
							fontFamily: FONT.mono,
							fontWeight: 600,
							fontSize: 14,
							letterSpacing: '0.16em',
							color,
						}}
					>
						{left}
					</span>
				</div>
			) : null}
			{right ? (
				<div
					style={{
						position: 'absolute',
						top: 42,
						right: 48,
						zIndex: 30,
						padding: '9px 16px',
						borderRadius: 999,
						background: bg,
						backdropFilter: 'blur(10px)',
						border: `1px solid ${dark ? 'rgba(250,249,245,0.16)' : 'rgba(20,20,19,0.08)'}`,
						fontFamily: FONT.mono,
						fontWeight: 600,
						fontSize: 14,
						letterSpacing: '0.14em',
						color,
					}}
				>
					{right}
				</div>
			) : null}
		</>
	);
};

/** Bottom caption-lane scrim so editor-added captions stay legible. */
export const CaptionLaneScrim: FC<{strength?: number; color?: 'ink' | 'paper'}> = ({
	strength = 0.82,
	color = 'ink',
}) => {
	const rgb = color === 'ink' ? '20,20,19' : '240,238,230';
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				right: 0,
				bottom: 0,
				height: 250,
				zIndex: 20,
				pointerEvents: 'none',
				background: `linear-gradient(to top, rgba(${rgb},${strength}) 0%, rgba(${rgb},${strength * 0.72}) 34%, rgba(${rgb},0) 100%)`,
			}}
		/>
	);
};

/** Camera-flash overlay fading from a color to transparent. */
export const Flash: FC<{
	at: number;
	duration?: number;
	color?: string;
	peak?: number;
}> = ({at, duration = 10, color = C.white, peak = 0.9}) => {
	const p = Math.max(0, 1 - Math.max(0, at) / duration);
	if (p <= 0) return null;
	return (
		<AbsoluteFill
			style={{
				backgroundColor: color,
				opacity: p * peak,
				zIndex: 80,
				pointerEvents: 'none',
			}}
		/>
	);
};
