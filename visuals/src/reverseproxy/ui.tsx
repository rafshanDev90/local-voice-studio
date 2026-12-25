import type {CSSProperties, FC, ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {C, clamp01, FONT, TOTAL} from './theme';

/* ------------------------------------------------------------------ */
/* Background                                                          */
/* ------------------------------------------------------------------ */

export const BlueprintBackground: FC<{frame: number}> = ({frame}) => {
	const gridShift = (frame * 0.16) % 64;
	const bigShift = (frame * 0.08) % 256;
	const sweepX = -380 + ((frame * 7.4) % 2000);
	const orbA = 14 + Math.sin(frame * 0.017) * 3;
	const orbB = 12 + Math.cos(frame * 0.013) * 3;

	return (
		<AbsoluteFill style={{backgroundColor: C.bg, overflow: 'hidden'}}>
			{/* Deep color wash */}
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(980px 780px at 82% 10%, rgba(56,225,255,0.17), transparent 66%), radial-gradient(900px 820px at 6% 90%, rgba(85,124,255,0.18), transparent 68%), radial-gradient(720px 620px at 8% 12%, rgba(255,184,77,0.08), transparent 70%), linear-gradient(180deg, #050B13 0%, #071425 46%, #040A12 100%)',
				}}
			/>
			{/* Slow moving glows */}
			<div
				style={{
					position: 'absolute',
					top: 280,
					right: -260,
					width: 760,
					height: 760,
					borderRadius: '50%',
					background: `radial-gradient(closest-side, rgba(56,225,255,${orbA / 100}), transparent)`,
					filter: 'blur(30px)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					bottom: -240,
					left: -260,
					width: 820,
					height: 820,
					borderRadius: '50%',
					background: `radial-gradient(closest-side, rgba(85,124,255,${orbB / 100}), transparent)`,
					filter: 'blur(34px)',
				}}
			/>

			{/* Blueprint grids */}
			<AbsoluteFill
				style={{
					backgroundImage:
						'linear-gradient(rgba(125,195,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(125,195,255,0.055) 1px, transparent 1px)',
					backgroundSize: '64px 64px',
					backgroundPosition: `${gridShift}px ${gridShift}px`,
				}}
			/>
			<AbsoluteFill
				style={{
					backgroundImage:
						'linear-gradient(rgba(125,195,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(125,195,255,0.07) 1px, transparent 1px)',
					backgroundSize: '256px 256px',
					backgroundPosition: `${bigShift}px ${bigShift}px`,
				}}
			/>
			{/* Crosshair markers */}
			{[
				[128, 320],
				[896, 640],
				[192, 1408],
				[832, 1632],
			].map(([x, y], i) => (
				<div
					key={i}
					style={{
						position: 'absolute',
						left: x,
						top: y,
						width: 18,
						height: 18,
						opacity: 0.28,
					}}
				>
					<div
						style={{
							position: 'absolute',
							left: 8,
							top: 0,
							width: 1.5,
							height: 18,
							background: C.cyan,
						}}
					/>
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 8,
							width: 18,
							height: 1.5,
							background: C.cyan,
						}}
					/>
				</div>
			))}

			{/* Diagonal scan light */}
			<div
				style={{
					position: 'absolute',
					top: -320,
					bottom: -320,
					left: sweepX,
					width: 280,
					transform: 'rotate(16deg)',
					background:
						'linear-gradient(90deg, rgba(56,225,255,0) 0%, rgba(56,225,255,0.045) 42%, rgba(56,225,255,0.11) 50%, rgba(56,225,255,0.045) 58%, rgba(56,225,255,0) 100%)',
					mixBlendMode: 'screen',
				}}
			/>

			{/* Edge vignette */}
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(115% 85% at 50% 46%, transparent 42%, rgba(2,6,12,0.58) 100%), linear-gradient(180deg, rgba(5,11,19,0.4) 0%, transparent 16%, transparent 82%, rgba(3,8,15,0.62) 100%)',
				}}
			/>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Persistent top chrome                                               */
/* ------------------------------------------------------------------ */

export const TopChrome: FC<{frame: number}> = ({frame}) => {
	const p = clamp01(frame / (TOTAL - 1));
	const dotPulse = 0.55 + 0.45 * Math.cos(frame * 0.16);
	return (
		<>
			<div
				style={{
					position: 'absolute',
					left: 70,
					right: 70,
					top: 94,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					zIndex: 50,
				}}
			>
				<div style={{display: 'flex', alignItems: 'center', gap: 13}}>
					<div
						style={{
							width: 11,
							height: 11,
							borderRadius: '50%',
							background: C.cyan,
							boxShadow: `0 0 ${10 + dotPulse * 10}px rgba(56,225,255,${0.55 + dotPulse * 0.35})`,
							opacity: 0.7 + dotPulse * 0.3,
						}}
					/>
					<span
						style={{
							fontFamily: FONT.mono,
							fontWeight: 700,
							fontSize: 21,
							letterSpacing: '0.15em',
							color: 'rgba(243,248,255,0.82)',
						}}
					>
						HOW THE WEB WORKS
					</span>
				</div>
				<div
					style={{
						padding: '8px 15px',
						borderRadius: 999,
						border: '1px solid rgba(125,195,255,0.25)',
						background: 'rgba(8,22,38,0.62)',
						backdropFilter: 'blur(10px)',
						fontFamily: FONT.mono,
						fontWeight: 700,
						fontSize: 18,
						letterSpacing: '0.12em',
						color: C.cyan,
					}}
				>
					EP.01
				</div>
			</div>

			{/* Timeline strip */}
			<div
				style={{
					position: 'absolute',
					left: 70,
					right: 70,
					top: 148,
					height: 3,
					borderRadius: 3,
					background: 'rgba(125,195,255,0.16)',
					zIndex: 50,
					overflow: 'hidden',
				}}
			>
				<div
					style={{
						width: `${p * 100}%`,
						height: '100%',
						borderRadius: 3,
						background: `linear-gradient(90deg, ${C.blue}, ${C.cyan})`,
						boxShadow: '0 0 14px rgba(56,225,255,0.55)',
					}}
				/>
			</div>
			{[1 / 3, 2 / 3].map((t) => (
				<div
					key={t}
					style={{
						position: 'absolute',
						left: `calc(70px + (100% - 140px) * ${t})`,
						top: 145,
						width: 2,
						height: 9,
						background: 'rgba(243,248,255,0.35)',
						zIndex: 51,
					}}
				/>
			))}
		</>
	);
};

/* ------------------------------------------------------------------ */
/* Small UI atoms                                                      */
/* ------------------------------------------------------------------ */

export const Kicker: FC<{
	children: ReactNode;
	color?: string;
	style?: CSSProperties;
}> = ({children, color = C.cyan, style}) => (
	<div
		style={{
			display: 'flex',
			alignItems: 'center',
			gap: 14,
			fontFamily: FONT.mono,
			fontWeight: 700,
			fontSize: 24,
			letterSpacing: '0.18em',
			color,
			textTransform: 'uppercase',
			...style,
		}}
	>
		<span
			style={{
				display: 'inline-block',
				width: 34,
				height: 2,
				background: color,
				boxShadow: `0 0 12px ${color}`,
			}}
		/>
		{children}
	</div>
);

export const DrawLine: FC<{
	progress: number;
	color?: string;
	width?: number;
	style?: CSSProperties;
	origin?: 'left' | 'right';
}> = ({progress, color = C.cyan, width = 2, style, origin = 'left'}) => (
	<div
		style={{
			height: width,
			background: color,
			transform: `scaleX(${clamp01(progress)})`,
			transformOrigin: `${origin} center`,
			boxShadow: `0 0 12px ${color}`,
			...style,
		}}
	/>
);

/* ------------------------------------------------------------------ */
/* Vector icons (draw-on progress 0..1)                                */
/* ------------------------------------------------------------------ */

export const ShieldIcon: FC<{
	p?: number;
	size?: number;
	color?: string;
	strokeWidth?: number;
}> = ({p = 1, size = 96, color = C.cyan, strokeWidth = 5.5}) => {
	const a = clamp01(p * 1.25);
	const b = clamp01((p - 0.5) * 2.1);
	const common = {
		fill: 'none',
		stroke: color,
		strokeLinecap: 'round' as const,
		strokeLinejoin: 'round' as const,
		pathLength: 1,
		strokeDasharray: 1,
	};
	return (
		<svg width={size} height={size} viewBox="0 0 100 100" fill="none">
			<path
				d="M50 8 L84 21 V47 C84 67 69 82 50 91 C31 82 16 67 16 47 V21 Z"
				{...common}
				strokeWidth={strokeWidth}
				strokeDashoffset={1 - a}
			/>
			<path
				d="M33 50 L45 62 L68 37"
				{...common}
				strokeWidth={strokeWidth + 0.5}
				strokeDashoffset={1 - b}
			/>
		</svg>
	);
};

export const GaugeIcon: FC<{
	p?: number;
	size?: number;
	color?: string;
}> = ({p = 1, size = 96, color = C.amber}) => {
	const draw = clamp01(p * 1.15);
	const needle = clamp01((p - 0.25) / 0.75);
	const angle = interpolate(needle, [0, 1], [-62, 42], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: Easing.out(Easing.back(1.5)),
	});
	const ticks = [190, 232, 270, 308, 350];
	return (
		<svg width={size} height={size} viewBox="0 0 100 100" fill="none">
			<path
				d="M15 73 A35 35 0 0 1 85 73"
				stroke="rgba(255,184,77,0.20)"
				strokeWidth={7}
				strokeLinecap="round"
			/>
			<path
				d="M15 73 A35 35 0 0 1 85 73"
				stroke={color}
				strokeWidth={7}
				strokeLinecap="round"
				pathLength={1}
				strokeDasharray={1}
				strokeDashoffset={1 - draw}
			/>
			{ticks.map((deg, i) => {
				const rad = (deg * Math.PI) / 180;
				const r1 = 25;
				const r2 = 30 + (i === 4 ? 2 : 0);
				return (
					<line
						key={deg}
						x1={50 + Math.cos(rad) * r1}
						y1={73 + Math.sin(rad) * r1}
						x2={50 + Math.cos(rad) * r2}
						y2={73 + Math.sin(rad) * r2}
						stroke={color}
						strokeWidth={2.4}
						strokeLinecap="round"
						opacity={0.35 + draw * 0.55}
					/>
				);
			})}
			<g transform={`rotate(${angle} 50 73)`} opacity={clamp01(needle * 2.2)}>
				<line
					x1={50}
					y1={73}
					x2={50}
					y2={40}
					stroke={C.white}
					strokeWidth={4.5}
					strokeLinecap="round"
				/>
				<circle cx={50} cy={73} r={6.5} fill={color} stroke={C.bg} strokeWidth={2} />
			</g>
		</svg>
	);
};

export const PulseIcon: FC<{
	p?: number;
	size?: number;
	color?: string;
}> = ({p = 1, size = 96, color = C.green}) => {
	const draw = clamp01(p * 1.1);
	return (
		<svg width={size} height={size} viewBox="0 0 100 100" fill="none">
			<path
				d="M5 52 H24 L33 29 L46 75 L57 42 L65 52 H95"
				stroke={color}
				strokeWidth={6.5}
				strokeLinecap="round"
				strokeLinejoin="round"
				pathLength={1}
				strokeDasharray={1}
				strokeDashoffset={1 - draw}
			/>
			<circle cx={95} cy={52} r={4.2} fill={color} opacity={clamp01((p - 0.85) * 6)} />
		</svg>
	);
};

export const BrowserIcon: FC<{size?: number; color?: string}> = ({
	size = 74,
	color = C.cyan,
}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" fill="none">
		<rect
			x={9}
			y={16}
			width={82}
			height={68}
			rx={12}
			stroke={color}
			strokeWidth={3.4}
			opacity={0.85}
		/>
		<line x1={9} y1={35} x2={91} y2={35} stroke={color} strokeWidth={3} opacity={0.55} />
		{[21, 30, 39].map((cx, i) => (
			<circle
				key={cx}
				cx={cx}
				cy={25.5}
				r={2.6}
				fill={color}
				opacity={0.85 - i * 0.2}
			/>
		))}
		<rect
			x={50}
			y={22}
			width={30}
			height={7}
			rx={3.5}
			fill={color}
			opacity={0.22}
		/>
		<path
			d="M23 52 H54 M23 65 H44"
			stroke={color}
			strokeWidth={3.2}
			strokeLinecap="round"
			opacity={0.7}
		/>
		<path
			d="M70 67 V45 M62 53 L70 45 L78 53"
			stroke={color}
			strokeWidth={3.6}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

export const GlobeIcon: FC<{size?: number; color?: string}> = ({
	size = 62,
	color = C.cyan,
}) => (
	<svg width={size} height={size} viewBox="0 0 100 100" fill="none">
		<circle cx={50} cy={50} r={33} stroke={color} strokeWidth={3.6} />
		<ellipse cx={50} cy={50} rx={14} ry={33} stroke={color} strokeWidth={3} opacity={0.75} />
		<line x1={17} y1={50} x2={83} y2={50} stroke={color} strokeWidth={3} opacity={0.75} />
		<path
			d="M25 34 C37 40 63 40 75 34 M25 66 C37 60 63 60 75 66"
			stroke={color}
			strokeWidth={2.8}
			opacity={0.55}
		/>
	</svg>
);

export const DeviceGlyph: FC<{
	kind: 'laptop' | 'phone' | 'tablet';
	color?: string;
}> = ({kind, color = C.cyan}) => (
	<svg width={42} height={42} viewBox="0 0 100 100" fill="none">
		{kind === 'laptop' ? (
			<>
				<rect x={18} y={24} width={64} height={42} rx={6} stroke={color} strokeWidth={4} />
				<path d="M8 74 H92" stroke={color} strokeWidth={5} strokeLinecap="round" />
				<path d="M38 74 H62" stroke={color} strokeWidth={3.5} strokeLinecap="round" opacity={0.5} />
			</>
		) : null}
		{kind === 'phone' ? (
			<>
				<rect x={31} y={13} width={38} height={74} rx={10} stroke={color} strokeWidth={4.2} />
				<line x1={44} y1={79} x2={56} y2={79} stroke={color} strokeWidth={3.5} strokeLinecap="round" opacity={0.6} />
				<line x1={44} y1={23} x2={56} y2={23} stroke={color} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
			</>
		) : null}
		{kind === 'tablet' ? (
			<>
				<rect x={23} y={16} width={54} height={68} rx={9} stroke={color} strokeWidth={4.2} />
				<line x1={43} y1={74} x2={57} y2={74} stroke={color} strokeWidth={3.2} strokeLinecap="round" opacity={0.6} />
				<rect x={32} y={27} width={36} height={36} rx={4} stroke={color} strokeWidth={2.5} opacity={0.45} />
			</>
		) : null}
	</svg>
);

/* ------------------------------------------------------------------ */
/* Title mask helper                                                   */
/* ------------------------------------------------------------------ */

export const MaskReveal: FC<{
	height: number;
	progress: number;
	children: ReactNode;
	delay?: number;
	style?: CSSProperties;
}> = ({height, progress, children, delay = 0, style}) => {
	const p = clamp01(progress);
	return (
		<div style={{height, overflow: 'hidden', ...style}}>
			<div
				style={{
					transform: `translateY(${(1 - p) * (height + 24) + delay}px)`,
					opacity: p,
				}}
			>
				{children}
			</div>
		</div>
	);
};
