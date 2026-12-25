import type {CSSProperties, FC, ReactNode} from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	OffthreadVideo,
	Sequence,
	interpolate,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {C, CLAMP, cursorVisible, FONT, pop, seg, typedText} from './theme';
import {CaptionLaneScrim, Dateline, Flash, InkStage, Kicker, MEDIA} from './ui';
import {HookTerminalFrame} from './HookScene';

const WORDMARK = staticFile(`${MEDIA}claude-code-wordmark.jpg`);
const UNICORN = staticFile(`${MEDIA}claude-3d-builds-editor-unicorn.png`);
const CLIP = staticFile(`${MEDIA}claude-3d-builds-unicorn-demo.mp4`);

const COMMENT_TEXT = 'DROP IT IN THE COMMENTS';
const BECAUSE_TEXT = 'because...';

/** 0→1→0 outline pulse around a choice card. */
const pulseAt = (local: number, at: number): number => {
	const rise = seg(local, at, at + 4, 0, 1, Easing.out(Easing.quad));
	const fall = 1 - seg(local, at + 5, at + 22, 0, 1, Easing.inOut(Easing.quad));
	return rise * fall;
};

/* ------------------------------------------------------------------ */
/* Comment bubble icon                                                 */
/* ------------------------------------------------------------------ */

const CommentBubble: FC<{size?: number; color?: string}> = ({
	size = 26,
	color = C.ink,
}) => (
	<svg width={size} height={size} viewBox="0 0 28 28" fill="none">
		<path
			d="M4 6.5A3.5 3.5 0 0 1 7.5 3h13A3.5 3.5 0 0 1 24 6.5v9a3.5 3.5 0 0 1-3.5 3.5H13l-5.4 4.2a.8.8 0 0 1-1.3-.62V19.1A3.5 3.5 0 0 1 4 15.5v-9Z"
			stroke={color}
			strokeWidth={2.4}
			strokeLinejoin="round"
		/>
		{[9.3, 14, 18.7].map((cx) => (
			<circle key={cx} cx={cx} cy={11} r={1.65} fill={color} />
		))}
	</svg>
);

/* ------------------------------------------------------------------ */
/* E1 + E2 — the two choice cards                                      */
/* ------------------------------------------------------------------ */

const CodeMock: FC = () => (
	<div
		style={{
			marginTop: 26,
			height: 318,
			borderRadius: 20,
			background: '#0F0F0E',
			border: '1px solid rgba(250,249,245,0.10)',
			overflow: 'hidden',
			position: 'relative',
			boxShadow: 'inset 0 1px 0 rgba(250,249,245,0.05)',
		}}
	>
		{/* Window chrome */}
		<div
			style={{
				height: 48,
				display: 'flex',
				alignItems: 'center',
				gap: 8,
				padding: '0 18px',
				background: '#1A1917',
				borderBottom: '1px solid rgba(250,249,245,0.07)',
			}}
		>
			{['#E0674F', '#D9A441', '#5E9B72'].map((color) => (
				<div
					key={color}
					style={{
						width: 9,
						height: 9,
						borderRadius: '50%',
						background: color,
						opacity: 0.8,
					}}
				/>
			))}
			<span
				style={{
					marginLeft: 12,
					fontFamily: FONT.mono,
					fontWeight: 600,
					fontSize: 13,
					color: 'rgba(250,249,245,0.42)',
				}}
			>
				claude — session.ts
			</span>
		</div>

		{/* Code lines */}
		<div
			style={{
				padding: '18px 22px',
				fontFamily: FONT.mono,
				fontWeight: 600,
				fontSize: 16,
				lineHeight: 1.72,
				color: 'rgba(250,249,245,0.72)',
				whiteSpace: 'pre',
			}}
		>
			<div>
				<span style={{color: C.claySoft}}>import</span> {'{'}
				<span style={{color: C.greenBright}}> route </span>
				{'}'} <span style={{color: C.claySoft}}>from</span>{' '}
				<span style={{color: C.amber}}>&apos;./route&apos;</span>;
			</div>
			<div style={{height: 8}} />
			<div>
				<span style={{color: C.claySoft}}>export async function</span>{' '}
				<span style={{color: C.sonnetLight}}>handle</span>(req) {'{'}
			</div>
			<div style={{paddingLeft: 26}}>
				<span style={{color: C.claySoft}}>const</span> edit ={' '}
				<span style={{color: C.claySoft}}>await</span>{' '}
				<span style={{color: C.sonnetLight}}>route</span>(req);
			</div>
			<div style={{paddingLeft: 26}}>
				<span style={{color: C.claySoft}}>return</span>{' '}
				<span style={{color: C.sonnetLight}}>retry</span>(edit, {'{'} attempts:{' '}
				<span style={{color: C.amber}}>3</span> {'}'});
			</div>
			<div>{'}'}</div>
		</div>

		{/* Footer */}
		<div
			style={{
				position: 'absolute',
				left: 22,
				right: 22,
				bottom: 16,
				display: 'flex',
				justifyContent: 'space-between',
				fontFamily: FONT.mono,
				fontWeight: 600,
				fontSize: 13,
				color: 'rgba(250,249,245,0.36)',
			}}
		>
			<span>main</span>
			<span style={{color: C.greenBright}}>✓ 42 passed</span>
		</div>
	</div>
);

const ChoiceCard: FC<{
	side: 'code' | 'builds';
	local: number;
	e2: number;
}> = ({side, local, e2}) => {
	const isCode = side === 'code';
	const enter = seg(local, 0, 22, 0, 1, Easing.out(Easing.cubic));
	if (enter <= 0) return null;

	// E1 geometry → E2 top-row geometry.
	const left = (isCode ? 110 : 1000) + (isCode ? 10 : 20) * e2;
	const top = 120 - 36 * e2;
	const width = 810 - 30 * e2;
	const height = 700 - 270 * e2;
	const innerScale = width / 810;

	// Playful A/B outline pulses: left at 24 & 66, right at 48 & 84.
	const outline = isCode
		? Math.max(pulseAt(local, 24), pulseAt(local, 66))
		: Math.max(pulseAt(local, 48), pulseAt(local, 84));

	const slide = (isCode ? -170 : 170) * (1 - enter);
	const angle = (isCode ? 7 : -7) * (1 - enter) + (isCode ? 5 : -5) * (1 - e2);
	const scale = 0.94 + enter * 0.06 + outline * 0.014;

	const cardStyle: CSSProperties = {
		position: 'absolute',
		left,
		top,
		width,
		height,
		borderRadius: 34,
		overflow: 'hidden',
		opacity: enter,
		transform: `perspective(2200px) translateX(${slide}px) rotateY(${angle}deg) scale(${scale})`,
		transformOrigin: '50% 50%',
		boxShadow: `0 48px 120px rgba(0,0,0,0.52), 0 0 ${outline * 70}px rgba(217,119,87,${outline * 0.5})`,
		backgroundColor: isCode ? '#181715' : C.paper,
		border: isCode
			? '1px solid rgba(250,249,245,0.14)'
			: '1px solid rgba(20,20,19,0.10)',
	};

	return (
		<div style={cardStyle}>
			{/* Fixed 810×700 design canvas; clipped as the card lifts in E2 */}
			<div
				style={{
					width: 810,
					height: 700,
					transform: `scale(${innerScale})`,
					transformOrigin: '0 0',
					position: 'relative',
					boxSizing: 'border-box',
					padding: 34,
					background: isCode
						? 'linear-gradient(155deg, #1C1B18 0%, #141413 72%)'
						: 'linear-gradient(160deg, #F7F4EC 0%, #EDE8DB 100%)',
					color: isCode ? C.white : C.ink,
				}}
			>
				{isCode ? (
					<>
						{/* Header row with official Claude Code wordmark */}
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'space-between',
							}}
						>
							<div
								style={{
									width: 330,
									height: 94,
									borderRadius: 20,
									overflow: 'hidden',
									position: 'relative',
									background: '#F0EEE6',
									boxShadow: '0 14px 30px rgba(0,0,0,0.35)',
									flexShrink: 0,
								}}
							>
								<Img
									src={WORDMARK}
									style={{
										position: 'absolute',
										width: 360,
										maxWidth: 'none',
										left: -15,
										top: -47,
									}}
								/>
							</div>
							<span
								style={{
									fontFamily: FONT.mono,
									fontWeight: 700,
									fontSize: 15,
									letterSpacing: '0.17em',
									color: 'rgba(250,249,245,0.42)',
								}}
							>
								OPTION A · TERMINAL
							</span>
						</div>

						<div style={{marginTop: 28}}>
							<Kicker color={C.clay} size={15}>
								CODE FIRST
							</Kicker>
							<div
								style={{
									marginTop: 12,
									fontFamily: FONT.sans,
									fontWeight: 800,
									fontSize: 52,
									lineHeight: 1.02,
									letterSpacing: '-0.025em',
									color: C.white,
								}}
							>
								TEST IN CLAUDE CODE
							</div>
							<div
								style={{
									marginTop: 10,
									fontFamily: FONT.serif,
									fontStyle: 'italic',
									fontSize: 29,
									color: 'rgba(250,249,245,0.62)',
								}}
							>
								Fast edits, refactors, and PRs.
							</div>
						</div>

						<CodeMock />
					</>
				) : (
					<>
						{/* Header row */}
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'space-between',
							}}
						>
							<div
								style={{
									display: 'inline-flex',
									alignItems: 'center',
									gap: 10,
									padding: '13px 22px',
									borderRadius: 999,
									background: C.clay,
									color: C.ink,
									fontFamily: FONT.mono,
									fontWeight: 700,
									fontSize: 15,
									letterSpacing: '0.15em',
									boxShadow: '0 12px 28px rgba(217,119,87,0.32)',
								}}
							>
								✦ OPTION B · IN THE BROWSER
							</div>
							<span
								style={{
									fontFamily: FONT.mono,
									fontWeight: 700,
									fontSize: 15,
									letterSpacing: '0.17em',
									color: 'rgba(20,20,19,0.42)',
								}}
							>
								NO SETUP
							</span>
						</div>

						<div style={{marginTop: 24}}>
							<Kicker color={C.clayDeep} size={15}>
								PROMPT TO PRINT
							</Kicker>
							<div
								style={{
									marginTop: 10,
									fontFamily: FONT.sans,
									fontWeight: 800,
									fontSize: 52,
									lineHeight: 1.02,
									letterSpacing: '-0.025em',
									color: C.ink,
								}}
							>
								TRY 3D BUILDS
							</div>
							<div
								style={{
									marginTop: 8,
									fontFamily: FONT.serif,
									fontStyle: 'italic',
									fontSize: 29,
									color: 'rgba(20,20,19,0.62)',
								}}
							>
								Prompts become physical objects.
							</div>
						</div>

						{/* Official editor still with gentle drift */}
						<div
							style={{
								marginTop: 22,
								height: 348,
								borderRadius: 22,
								overflow: 'hidden',
								position: 'relative',
								border: '1px solid rgba(20,20,19,0.10)',
								background: '#EFECE1',
								boxShadow: '0 14px 32px rgba(20,20,19,0.12)',
							}}
						>
							<Img
								src={UNICORN}
								style={{
									width: '100%',
									height: '100%',
									objectFit: 'cover',
									objectPosition: '50% 56%',
									transform: `scale(${1.06 - seg(local, 0, 120) * 0.06})`,
								}}
							/>
						</div>
					</>
				)}
			</div>

			{/* Coral selection outline pulse */}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: 34,
					pointerEvents: 'none',
					boxShadow: `inset 0 0 0 4px ${C.clay}, inset 0 0 40px rgba(217,119,87,${outline * 0.28})`,
					opacity: outline,
				}}
			/>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* E3 + E4 — full-bleed loop clip, then shrink back to the terminal    */
/* ------------------------------------------------------------------ */

const LoopChip: FC<{local: number}> = ({local}) => (
	<div
		style={{
			position: 'absolute',
			left: 48,
			top: 42,
			zIndex: 30,
			display: 'inline-flex',
			alignItems: 'center',
			gap: 12,
			padding: '13px 22px',
			borderRadius: 999,
			background: 'rgba(20,20,19,0.86)',
			border: '1px solid rgba(250,249,245,0.18)',
			backdropFilter: 'blur(12px)',
			boxShadow: '0 16px 40px rgba(0,0,0,0.35)',
			color: C.white,
			fontFamily: FONT.mono,
			fontWeight: 700,
			fontSize: 16,
			letterSpacing: '0.14em',
		}}
	>
		<span
			style={{
				width: 10,
				height: 10,
				borderRadius: '50%',
				background: C.clay,
				boxShadow: '0 0 14px rgba(217,119,87,0.9)',
				opacity: 0.62 + 0.38 * Math.cos(local * 0.34),
			}}
		/>
		3D BUILDS · LOOPING
	</div>
);

const artifactHold = (local: number): ReactNode => {
	const shrink = seg(local, 390, 404, 0, 1, Easing.inOut(Easing.cubic));
	const fade = seg(local, 396, 402, 0, 1, Easing.inOut(Easing.quad));
	const push = interpolate(local, [210, 404], [1, 1.035], {
		...CLAMP,
		easing: Easing.linear,
	});
	const wrapperOpacity = 1 - fade;
	// In E4 the clip stays mounted until 404, but fades out onto the seam plate.
	return (
		<AbsoluteFill style={{zIndex: 40}}>
			{local >= 386 ? (
				<AbsoluteFill
					style={{
						transform: 'scale(1.05)',
						transformOrigin: '50% 52%',
					}}
				>
					<HookTerminalFrame
						typedChars={0}
						cursorOn={cursorVisible(local - 419)}
					/>
				</AbsoluteFill>
			) : null}

			{local < 404 ? (
				<AbsoluteFill
					style={{
						opacity: wrapperOpacity,
						transform: `perspective(1800px) scale(${push * (1 - shrink * 0.18)})`,
						transformOrigin: '50% 50%',
						borderRadius: shrink * 34,
						overflow: 'hidden',
						backgroundColor: '#F2EFE7',
						boxShadow: `0 ${shrink * 60}px ${shrink * 120}px rgba(0,0,0,${shrink * 0.55})`,
						zIndex: 45,
					}}
				>
					<Sequence from={210} durationInFrames={194}>
						<OffthreadVideo
							src={CLIP}
							muted
							playbackRate={0.88}
							style={{width: '100%', height: '100%', objectFit: 'cover'}}
						/>
					</Sequence>

					{/* Top-left loop chip */}
					<div style={{opacity: 1 - shrink}}>
						<LoopChip local={local} />
					</div>

					{/* Clean light caption lane */}
					<div style={{opacity: 1 - shrink}}>
						<CaptionLaneScrim color="paper" strength={0.95} />
					</div>
				</AbsoluteFill>
			) : null}

			{/* Entry flash at 53.0 s, coral flash at 59.2 s */}
			{local >= 210 && local < 219 ? (
				<Flash at={local - 210} duration={8} color={C.white} peak={0.72} />
			) : null}
			{local >= 396 && local < 407 ? (
				<Flash at={local - 396} duration={10} color={C.clay} peak={0.5} />
			) : null}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Scene E — CTA + seamless loop, 46.0–60.0 s (420 frames)             */
/* ------------------------------------------------------------------ */

export const CtaScene: FC = () => {
	const local = useCurrentFrame();

	const e2 = seg(local, 105, 124, 0, 1, Easing.inOut(Easing.cubic));
	const punch = seg(local, 196, 210, 1, 1.07, Easing.in(Easing.cubic));
	const chooseLayer = local < 210;

	const orIn = pop(local, 16, {damping: 12, stiffness: 170});
	const orOut = 1 - seg(local, 100, 116, 0, 1, Easing.in(Easing.quad));
	const pill = pop(local, 114, {damping: 13, stiffness: 175});
	const pillOp = Math.min(1, pill);
	const typed = typedText(BECAUSE_TEXT, local, 116, 142);
	const cursorOn =
		local < 146 ? true : local % 30 < 16;

	return (
		<AbsoluteFill
			style={{
				backgroundColor: C.ink,
				overflow: 'hidden',
			}}
		>
			{chooseLayer ? (
				<AbsoluteFill
					style={{
						transform: `scale(${punch})`,
						transformOrigin: '50% 50%',
					}}
				>
					<InkStage>
						<Dateline
							left="THE CHOICE // CLAUDE 5.6"
							right="05 / 05"
							dark
						/>

						<ChoiceCard side="code" local={local} e2={e2} />
						<ChoiceCard side="builds" local={local} e2={e2} />

						{/* Center "or" medallion */}
						{orOut > 0.001 ? (
							<div
								style={{
									position: 'absolute',
									left: 908,
									top: 418,
									width: 104,
									height: 104,
									borderRadius: '50%',
									background: C.paper,
									color: C.ink,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									fontFamily: FONT.serif,
									fontStyle: 'italic',
									fontSize: 48,
									lineHeight: 1,
									boxShadow:
										'0 18px 44px rgba(0,0,0,0.5), inset 0 0 0 2px rgba(20,20,19,0.10)',
									opacity: orIn * orOut,
									transform: `translateY(${-18 * e2}px) scale(${0.7 + orIn * 0.3}) rotate(${(1 - orIn) * -12}deg)`,
									zIndex: 20,
								}}
							>
								or
							</div>
						) : null}

						{/* E2 — comment pill */}
						{local >= 112 ? (
							<div
								style={{
									position: 'absolute',
									left: 0,
									right: 0,
									top: 556,
									display: 'flex',
									justifyContent: 'center',
									opacity: pillOp,
									transform: `translateY(${(1 - pill) * 28}px) scale(${0.84 + Math.min(1, pill) * 0.16})`,
									zIndex: 25,
								}}
							>
								<div
									style={{
										display: 'inline-flex',
										alignItems: 'center',
										gap: 14,
										padding: '16px 32px',
										borderRadius: 999,
										background: C.clay,
										color: C.ink,
										boxShadow:
											'0 20px 50px rgba(0,0,0,0.48), 0 0 54px rgba(217,119,87,0.35)',
										fontFamily: FONT.sans,
										fontWeight: 800,
										fontSize: 22,
										letterSpacing: '0.12em',
									}}
								>
									<CommentBubble size={27} color={C.ink} />
									{COMMENT_TEXT}
								</div>
							</div>
						) : null}

						{/* E2 — "because..." types in */}
						{local >= 116 ? (
							<div
								style={{
									position: 'absolute',
									left: 620,
									top: 646,
									whiteSpace: 'nowrap',
									fontFamily: FONT.serif,
									fontStyle: 'italic',
									fontSize: 214,
									lineHeight: 0.9,
									letterSpacing: '-0.02em',
									color: C.white,
									textShadow: '0 24px 70px rgba(0,0,0,0.45)',
									zIndex: 22,
								}}
							>
								{typed}
								<span
									style={{
										display: 'inline-block',
										width: 10,
										height: 158,
										marginLeft: 12,
										borderRadius: 5,
										background: C.clay,
										boxShadow: '0 0 26px rgba(217,119,87,0.7)',
										verticalAlign: 'middle',
										transform: 'translateY(-6px)',
										opacity: cursorOn ? 1 : 0,
									}}
								/>
							</div>
						) : null}
					</InkStage>
				</AbsoluteFill>
			) : null}

			{/* E3 + E4 — 3D loop hold and loop seam */}
			{local >= 210 ? artifactHold(local) : null}
		</AbsoluteFill>
	);
};
