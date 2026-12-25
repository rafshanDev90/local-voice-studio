import type {FC} from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	OffthreadVideo,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {
	C,
	CLAMP,
	cursorVisible,
	FONT,
	pop,
	progress,
	seg,
} from './theme';
import {
	CaptionLaneScrim,
	ClaudeSpark,
	Dateline,
	InkStage,
	MEDIA,
} from './ui';
import {interpolate} from 'remotion';

const PROMPT_TEXT =
	'claude "design a wall-mounted LED display case..."';

/**
 * The opening terminal plate. Also reused verbatim as the loop seam at the
 * end of the CTA so the last frames match frame 0 of the timeline.
 */
export const HookTerminalFrame: FC<{
	typedChars: number;
	cursorOn: boolean;
}> = ({typedChars, cursorOn}) => {
	const shown = PROMPT_TEXT.slice(0, Math.max(0, typedChars));
	const typing = typedChars < PROMPT_TEXT.length;
	return (
		<InkStage>
			<Dateline left="ANTHROPIC // DEC 21 2026" right="01 / 05" dark />

			{/* Soft coral glow behind the window */}
			<div
				style={{
					position: 'absolute',
					left: 430,
					top: 400,
					width: 1060,
					height: 330,
					borderRadius: '50%',
					background:
						'radial-gradient(closest-side, rgba(217,119,87,0.28), rgba(217,119,87,0))',
					filter: 'blur(20px)',
				}}
			/>

			<div
				style={{
					position: 'absolute',
					left: 260,
					top: 372,
					width: 1400,
					height: 296,
					borderRadius: 26,
					backgroundColor: '#171614',
					border: '1px solid rgba(250,249,245,0.12)',
					boxShadow:
						'0 40px 120px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)',
					overflow: 'hidden',
				}}
			>
				{/* Title bar */}
				<div
					style={{
						height: 54,
						background: C.inkSoft,
						borderBottom: '1px solid rgba(250,249,245,0.08)',
						display: 'flex',
						alignItems: 'center',
						padding: '0 24px',
						gap: 10,
					}}
				>
					{['#E0674F', '#D9A441', '#5E9B72'].map((color) => (
						<div
							key={color}
							style={{
								width: 11,
								height: 11,
								borderRadius: '50%',
								background: color,
								opacity: 0.85,
							}}
						/>
					))}
					<span
						style={{
							marginLeft: 16,
							fontFamily: FONT.mono,
							fontWeight: 600,
							fontSize: 16,
							color: 'rgba(250,249,245,0.48)',
							letterSpacing: '0.04em',
						}}
					>
						claude — zsh
					</span>
					<span
						style={{
							marginLeft: 'auto',
							fontFamily: FONT.mono,
							fontWeight: 600,
							fontSize: 15,
							color: 'rgba(250,249,245,0.34)',
						}}
					>
						1920×1080
					</span>
				</div>

				{/* Prompt line */}
				<div
					style={{
						padding: '48px 40px 0',
						display: 'flex',
						alignItems: 'center',
						gap: 18,
					}}
				>
					<span
						style={{
							fontFamily: FONT.mono,
							fontWeight: 700,
							fontSize: 34,
							color: C.clay,
						}}
					>
						❯
					</span>
					<span
						style={{
							fontFamily: FONT.mono,
							fontWeight: 600,
							fontSize: 31,
							color: C.white,
							letterSpacing: '-0.02em',
							whiteSpace: 'pre',
						}}
					>
						{shown}
					</span>
					<div
						style={{
							width: 15,
							height: 36,
							borderRadius: 3,
							background: C.clay,
							opacity: typing || cursorOn ? 1 : 0,
							boxShadow: '0 0 18px rgba(217,119,87,0.55)',
						}}
					/>
				</div>

				{/* Footer meta */}
				<div
					style={{
						position: 'absolute',
						left: 40,
						right: 40,
						bottom: 26,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'space-between',
					}}
				>
					<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
						<ClaudeSpark size={17} />
						<span
							style={{
								fontFamily: FONT.sans,
								fontWeight: 500,
								fontSize: 17,
								color: 'rgba(250,249,245,0.55)',
							}}
						>
							Claude Code
						</span>
					</div>
					<span
						style={{
							fontFamily: FONT.mono,
							fontWeight: 600,
							fontSize: 15,
							letterSpacing: '0.1em',
							color: 'rgba(250,249,245,0.34)',
						}}
					>
						OPUS 5.6 · SONNET 5.6 · 3D BUILDS
					</span>
				</div>
			</div>
		</InkStage>
	);
};

/** Beat A1 — fast zoom-settle on the terminal. */
const HookTerminalBeat: FC = () => {
	const local = useCurrentFrame();
	const zoom = seg(
		local,
		0,
		35,
		1.05,
		1.0,
		Easing.out(Easing.cubic),
	);
	const typedChars = Math.round(
		seg(local, 7, 32, 0, PROMPT_TEXT.length, Easing.linear),
	);
	return (
		<AbsoluteFill
			style={{
				transform: `scale(${zoom})`,
				transformOrigin: '50% 52%',
			}}
		>
			<HookTerminalFrame
				typedChars={typedChars}
				cursorOn={cursorVisible(local)}
			/>
		</AbsoluteFill>
	);
};

/** Beat A2 — official split hero wipes in as the model title card. */
const HookHeroBeat: FC = () => {
	const local = useCurrentFrame();
	const reveal = seg(local, 0, 8, 0, 1, Easing.out(Easing.quad));
	const scale = interpolate(local, [0, 54], [1.045, 1.0], {
		...CLAMP,
		easing: Easing.out(Easing.cubic),
	});
	const lineGrow = progress(local, 6, 30, Easing.out(Easing.cubic));
	return (
		<AbsoluteFill style={{backgroundColor: C.ink}}>
			<AbsoluteFill
				style={{
					clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
				}}
			>
				<Img
					src={staticFile(`${MEDIA}claude-opus-sonnet-5-6-hero.jpg`)}
					style={{
						width: '100%',
						height: '100%',
						objectFit: 'cover',
						transform: `scale(${scale})`,
					}}
				/>
			</AbsoluteFill>

			{/* Wipe edge */}
			{reveal < 1 ? (
				<div
					style={{
						position: 'absolute',
						top: 0,
						bottom: 0,
						left: `${reveal * 100}%`,
						width: 18,
						marginLeft: -9,
						background: C.clay,
						boxShadow: '0 0 50px rgba(217,119,87,0.9)',
					}}
				/>
			) : null}

			{/* Thin coral split line */}
			<div
				style={{
					position: 'absolute',
					left: 959,
					top: 0,
					width: 3,
					height: `${lineGrow * 100}%`,
					background: C.clay,
					opacity: 0.85,
					boxShadow: '0 0 22px rgba(217,119,87,0.8)',
				}}
			/>

			<Dateline left="ANTHROPIC // DEC 21 2026" dark />
			<CaptionLaneScrim strength={0.78} />
		</AbsoluteFill>
	);
};

/** Beat A3 — official 3D editor footage rotates with two launch labels. */
const HookThreeDBeat: FC = () => {
	const local = useCurrentFrame();
	const scale = interpolate(local, [0, 108], [1.12, 1.0], {
		...CLAMP,
		easing: Easing.out(Easing.cubic),
	});
	const pill = pop(local, 14);
	const chip = pop(local, 46);
	return (
		<AbsoluteFill style={{backgroundColor: C.ink, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${scale})`}}>
				<OffthreadVideo
					src={staticFile(`${MEDIA}claude-3d-builds-unicorn-demo.mp4`)}
					muted
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			</AbsoluteFill>

			{/* Legibility scrims over the official footage */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 0,
					height: 190,
					background:
						'linear-gradient(to bottom, rgba(20,20,19,0.42), rgba(20,20,19,0))',
				}}
			/>
			<CaptionLaneScrim strength={0.62} />

			<div
				style={{
					position: 'absolute',
					top: 44,
					left: 48,
					transform: `translateY(${(1 - pill) * -20}px) scale(${0.92 + pill * 0.08})`,
					transformOrigin: 'left center',
					opacity: Math.min(1, local / 6),
					display: 'flex',
					alignItems: 'center',
					gap: 12,
					padding: '13px 22px',
					borderRadius: 999,
					backgroundColor: C.clay,
					color: C.ink,
					boxShadow: '0 14px 40px rgba(0,0,0,0.35)',
					fontFamily: FONT.sans,
					fontWeight: 700,
					fontSize: 20,
					letterSpacing: '0.04em',
				}}
			>
				<span style={{fontSize: 22, lineHeight: 1}}>✦</span>
				PROMPT → 3D MODEL
			</div>

			<div
				style={{
					position: 'absolute',
					top: 46,
					right: 48,
					transform: `scale(${0.9 + chip * 0.1})`,
					opacity: chip,
					padding: '12px 20px',
					borderRadius: 999,
					backgroundColor: 'rgba(250,249,245,0.92)',
					border: '1px solid rgba(20,20,19,0.12)',
					boxShadow: '0 12px 34px rgba(0,0,0,0.25)',
					fontFamily: FONT.mono,
					fontWeight: 700,
					fontSize: 17,
					letterSpacing: '0.12em',
					color: C.ink,
				}}
			>
				STL · 3MF · STEP
			</div>

		</AbsoluteFill>
	);
};

/** Scene A — Hook, 0.0–6.4 s (192 frames). */
export const HookScene: FC = () => {
	const local = useCurrentFrame();
	// A1 0–36, A2 36–90, A3 90–198 (overlaps next beat by 6 frames for wipe)
	return (
		<AbsoluteFill style={{backgroundColor: C.ink}}>
			{local < 36 ? (
				<AbsoluteFill>
					<HookTerminalBeat />
				</AbsoluteFill>
			) : null}
			{local >= 36 && local < 90 ? (
				<AbsoluteFill>
					<HookHeroBeat />
				</AbsoluteFill>
			) : null}
			{local >= 90 ? (
				<AbsoluteFill>
					<HookThreeDBeat />
				</AbsoluteFill>
			) : null}
		</AbsoluteFill>
	);
};
