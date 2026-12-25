import type {CSSProperties, FC, ReactNode} from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {C, CLAMP, FONT, pop, seg} from './theme';
import {ClaudeSpark, Dateline, MEDIA} from './ui';

const HERO = staticFile(`${MEDIA}claude-opus-sonnet-5-6-hero.jpg`);

/* ------------------------------------------------------------------ */
/* Small motif icons                                                   */
/* ------------------------------------------------------------------ */

const OpusGlyph: FC<{color: string}> = ({color}) => (
	<svg width={54} height={54} viewBox="0 0 54 54" fill="none">
		{[0, 1, 2].map((i) => (
			<rect
				key={i}
				x={8 + i * 6}
				y={10 + i * 6}
				width={26}
				height={26}
				rx={6}
				stroke={color}
				strokeWidth={2.6}
				opacity={1 - i * 0.28}
			/>
		))}
	</svg>
);

const SonnetGlyph: FC<{color: string}> = ({color}) => (
	<svg width={56} height={54} viewBox="0 0 56 54" fill="none">
		{[0, 1, 2].map((i) => (
			<path
				key={i}
				d={`M${10 + i * 14} 12 L${24 + i * 14} 27 L${10 + i * 14} 42`}
				stroke={color}
				strokeWidth={5}
				strokeLinecap="round"
				strokeLinejoin="round"
				opacity={1 - i * 0.26}
			/>
		))}
	</svg>
);

/* ------------------------------------------------------------------ */
/* Host placeholder window                                             */
/* ------------------------------------------------------------------ */

const HostWindow: FC<{local: number; enter: number}> = ({local, enter}) => {
	const corner: CSSProperties = {
		position: 'absolute',
		width: 28,
		height: 28,
		borderColor: 'rgba(20,20,19,0.22)',
		borderStyle: 'solid',
		borderWidth: 0,
	};
	return (
		<div
			style={{
				position: 'absolute',
				left: 700,
				top: 122,
				width: 520,
				height: 660,
				borderRadius: 32,
				overflow: 'hidden',
				background: 'linear-gradient(160deg, #F8F4EB 0%, #EDE6D8 100%)',
				border: '2px solid rgba(217,119,87,0.78)',
				boxShadow:
					'0 44px 110px rgba(0,0,0,0.58), inset 0 1px 0 rgba(255,255,255,0.7)',
				color: C.ink,
				opacity: enter,
				transform: `translateY(${(1 - enter) * 38}px) scale(${0.975 + enter * 0.025})`,
			}}
		>
			{/* faint framing grid */}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					backgroundImage:
						'linear-gradient(rgba(20,20,19,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(20,20,19,0.045) 1px, transparent 1px)',
					backgroundSize: '48px 48px',
					opacity: 0.7,
				}}
			/>
			{/* framing marks */}
			<div style={{...corner, left: 24, top: 24, borderTopWidth: 3, borderLeftWidth: 3}} />
			<div style={{...corner, right: 24, top: 24, borderTopWidth: 3, borderRightWidth: 3}} />
			<div style={{...corner, left: 24, bottom: 24, borderBottomWidth: 3, borderLeftWidth: 3}} />
			<div style={{...corner, right: 24, bottom: 24, borderBottomWidth: 3, borderRightWidth: 3}} />

			<div
				style={{
					position: 'absolute',
					left: 28,
					top: 30,
					padding: '6px 12px',
					borderRadius: 999,
					background: 'rgba(20,20,19,0.05)',
					border: '1px solid rgba(20,20,19,0.08)',
					fontFamily: FONT.mono,
					fontWeight: 600,
					fontSize: 12,
					letterSpacing: '0.15em',
					color: C.muted,
				}}
			>
				TALKING HEAD
			</div>
			<div
				style={{
					position: 'absolute',
					right: 28,
					top: 30,
					padding: '6px 12px',
					borderRadius: 999,
					background: 'rgba(20,20,19,0.05)',
					border: '1px solid rgba(20,20,19,0.08)',
					fontFamily: FONT.mono,
					fontWeight: 600,
					fontSize: 12,
					letterSpacing: '0.15em',
					color: C.muted,
				}}
			>
				16:9
			</div>

			{/* centered placeholder */}
			<div
				style={{
					position: 'absolute',
					inset: 0,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					justifyContent: 'center',
					textAlign: 'center',
					paddingBottom: 18,
				}}
			>
				<div
					style={{
						width: 98,
						height: 98,
						borderRadius: '50%',
						background: 'rgba(217,119,87,0.12)',
						border: '1px solid rgba(217,119,87,0.28)',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						transform: `scale(${0.9 + enter * 0.1})`,
					}}
				>
					<ClaudeSpark size={46} />
				</div>
				<div
					style={{
						marginTop: 24,
						fontFamily: FONT.sans,
						fontWeight: 700,
						fontSize: 22,
						letterSpacing: '0.15em',
						color: C.ink,
					}}
				>
					HOST FOOTAGE
				</div>
				<div
					style={{
						marginTop: 9,
						fontFamily: FONT.mono,
						fontWeight: 600,
						fontSize: 14,
						letterSpacing: '0.1em',
						color: C.muted,
					}}
				>
					MEDIUM CLOSE-UP · 16:9
				</div>
				<div
					style={{
						marginTop: 22,
						padding: '8px 14px',
						borderRadius: 999,
						background: 'rgba(20,20,19,0.045)',
						fontFamily: FONT.sans,
						fontWeight: 500,
						fontSize: 14,
						color: 'rgba(107,103,95,0.9)',
					}}
				>
					Creator&apos;s own clip goes here
				</div>
			</div>

			{/* quiet REC-style footer */}
			<div
				style={{
					position: 'absolute',
					left: 30,
					bottom: 32,
					display: 'flex',
					alignItems: 'center',
					gap: 8,
					fontFamily: FONT.mono,
					fontWeight: 600,
					fontSize: 12,
					letterSpacing: '0.14em',
					color: 'rgba(107,103,95,0.75)',
				}}
			>
				<span
					style={{
						width: 8,
						height: 8,
						borderRadius: '50%',
						background: C.clay,
						opacity: local % 40 < 24 ? 1 : 0.35,
					}}
				/>
				CREATOR CLIP
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Verdict glass cards                                                 */
/* ------------------------------------------------------------------ */

const VerdictCard: FC<{
	side: 'opus' | 'sonnet';
	local: number;
	lit: number;
	enter: number;
	children?: ReactNode;
}> = ({side, local, lit, enter}) => {
	const isOpus = side === 'opus';
	const accent = isOpus ? C.opusLight : C.sonnetLight;
	const glowRgb = isOpus ? '94,125,104' : '63,127,196';
	const pillAt = isOpus ? 100 : 28;
	const pill = pop(local, pillAt, {damping: 13, stiffness: 175});
	const pillOp = Math.min(1, pill);

	// Opus gets a heavy, deep settle; Sonnet gets a light speed-line sweep.
	const settle = isOpus
		? 1 +
			0.02 *
				seg(local, 96, 114, 0, 1, Easing.out(Easing.cubic)) *
				(1 - 0.25 * seg(local, 114, 168))
		: 1;
	const sweep = isOpus
		? 0
		: seg(local, 24, 64, 0, 1, Easing.out(Easing.quad)) * lit;

	return (
		<div
			style={{
				position: 'absolute',
				top: 170,
				left: isOpus ? 96 : 1304,
				width: 520,
				height: 560,
				opacity: enter,
				transform: `translateX(${(1 - enter) * (isOpus ? -44 : 44)}px) scale(${settle})`,
			}}
		>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: 30,
					overflow: 'hidden',
					background:
						'linear-gradient(165deg, rgba(250,249,245,0.10), rgba(250,249,245,0.025))',
					backdropFilter: 'blur(22px)',
					boxShadow: `0 34px 90px rgba(0,0,0,0.40), 0 20px 80px rgba(${glowRgb},${0.30 * lit})`,
				}}
			>
				{/* Colored glass wash when lit */}
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: isOpus
							? 'linear-gradient(160deg, rgba(94,125,104,0.58), rgba(94,125,104,0.10) 72%)'
							: 'linear-gradient(160deg, rgba(63,127,196,0.56), rgba(63,127,196,0.10) 72%)',
						opacity: lit,
					}}
				/>

				{/* Top border highlight */}
				<div
					style={{
						position: 'absolute',
						inset: 0,
						borderRadius: 30,
						border: `2px solid ${accent}`,
						opacity: lit,
					}}
				/>

				{/* Sonnet speed-line sweep along top edge */}
				{!isOpus ? (
					<div
						style={{
							position: 'absolute',
							top: 0,
							left: 0,
							width: 240,
							height: 4,
							background:
								'linear-gradient(90deg, rgba(138,188,242,0), rgba(138,188,242,0.98), rgba(138,188,242,0))',
							transform: `translateX(${-240 + sweep * 760}px)`,
							opacity: sweep > 0 && sweep < 1 ? 1 : 0,
						}}
					/>
				) : null}

				<div
					style={{
						position: 'relative',
						height: '100%',
						boxSizing: 'border-box',
						padding: 36,
						display: 'flex',
						flexDirection: 'column',
					}}
				>
					<div
						style={{
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'space-between',
						}}
					>
						<div style={{display: 'flex', alignItems: 'center', gap: 10}}>
							<ClaudeSpark size={22} />
							<span
								style={{
									fontFamily: FONT.mono,
									fontWeight: 600,
									fontSize: 15,
									letterSpacing: '0.17em',
									color: 'rgba(250,249,245,0.78)',
								}}
							>
								CLAUDE
							</span>
						</div>
						<div style={{opacity: 0.55 + lit * 0.45}}>
							{isOpus ? (
								<OpusGlyph color={accent} />
							) : (
								<SonnetGlyph color={accent} />
							)}
						</div>
					</div>

					<div
						style={{
							fontFamily: FONT.serif,
							fontSize: 78,
							lineHeight: 0.94,
							letterSpacing: '-0.02em',
							color: C.white,
							marginTop: 26,
						}}
					>
						{isOpus ? 'Opus 5.6' : 'Sonnet 5.6'}
					</div>

					<div
						style={{
							height: 1,
							background: 'rgba(250,249,245,0.16)',
							marginTop: 24,
							marginBottom: 22,
						}}
					/>

					<div
						style={{
							fontFamily: FONT.sans,
							fontWeight: 600,
							fontSize: 23,
							letterSpacing: '-0.01em',
							color: 'rgba(250,249,245,0.94)',
						}}
					>
						{isOpus
							? 'Made for heavy lifting.'
							: 'Built to be the daily driver.'}
					</div>
					<div
						style={{
							marginTop: 9,
							fontFamily: FONT.sans,
							fontWeight: 400,
							fontSize: 17,
							lineHeight: 1.42,
							color: 'rgba(250,249,245,0.64)',
						}}
					>
						{isOpus
							? 'Deep reasoning when the problem gets hard.'
							: 'Fast, fluid, and ready for every workflow.'}
					</div>

					<div style={{marginTop: 'auto'}}>
						<div
							style={{
								display: 'inline-flex',
								alignItems: 'center',
								gap: 10,
								padding: '13px 20px',
								borderRadius: 999,
								background: accent,
								color: C.ink,
								fontFamily: FONT.sans,
								fontWeight: 700,
								fontSize: 16,
								letterSpacing: '0.11em',
								opacity: pillOp,
								transform: `scale(${0.78 + Math.min(1, pill) * 0.22}) translateY(${(1 - Math.min(1, pill)) * 10}px)`,
								transformOrigin: 'left center',
								boxShadow: `0 12px 30px rgba(${glowRgb},0.42)`,
							}}
						>
							<span
								style={{
									width: 8,
									height: 8,
									borderRadius: '50%',
									background: C.ink,
									opacity: 0.75,
								}}
							/>
							{isOpus ? 'HEAVY REASONING' : 'DAILY DRIVER'}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Scene D — Verdict / talking head, 38.8–46.0 s (216 frames)          */
/* ------------------------------------------------------------------ */

export const VerdictScene: FC = () => {
	const local = useCurrentFrame();

	const splitP = seg(local, 0, 14, 0, 1, Easing.inOut(Easing.cubic));
	const hostIn = seg(local, 2, 22, 0, 1, Easing.out(Easing.cubic));
	const leftIn = seg(local, 5, 24, 0, 1, Easing.out(Easing.cubic));
	const rightIn = seg(local, 7, 26, 0, 1, Easing.out(Easing.cubic));

	const sonnetLit = seg(local, 22, 40, 0, 1, Easing.out(Easing.cubic));
	const opusLit = seg(local, 94, 116, 0, 1, Easing.out(Easing.cubic));

	const push = interpolate(local, [160, 216], [1, 1.022], {
		...CLAMP,
		easing: Easing.in(Easing.cubic),
	});
	const bgScale = interpolate(local, [0, 216], [1.0, 1.035], {
		...CLAMP,
		easing: Easing.linear,
	});

	return (
		<AbsoluteFill
			style={{
				backgroundColor: '#0F0F0E',
				overflow: 'hidden',
			}}
		>
			<AbsoluteFill
				style={{
					transform: `scale(${push})`,
					transformOrigin: '50% 46%',
				}}
			>
				{/* Hero texture as green / blue atmosphere */}
				<Img
					src={HERO}
					style={{
						position: 'absolute',
						width: 4200,
						height: 2205,
						maxWidth: 'none',
						left: -1140,
						top: -1125,
						opacity: 0.62,
						transform: `scale(${bgScale})`,
						transformOrigin: '50% 50%',
					}}
				/>
				<AbsoluteFill
					style={{
						background:
							'linear-gradient(90deg, rgba(17,31,22,0.86) 0%, rgba(20,20,19,0.54) 30%, rgba(20,20,19,0.74) 50%, rgba(20,20,19,0.54) 70%, rgba(10,29,51,0.88) 100%)',
					}}
				/>
				<AbsoluteFill
					style={{
						background:
							'linear-gradient(180deg, rgba(20,20,19,0.78) 0%, rgba(20,20,19,0.06) 24%, rgba(20,20,19,0.14) 60%, rgba(20,20,19,0.97) 93%)',
					}}
				/>

				<Dateline left="THE VERDICT // OPUS VS SONNET" right="04 / 05" dark />

				<VerdictCard side="opus" local={local} lit={opusLit} enter={leftIn} />
				<HostWindow local={local} enter={hostIn} />
				<VerdictCard
					side="sonnet"
					local={local}
					lit={sonnetLit}
					enter={rightIn}
				/>
			</AbsoluteFill>

			{/* Split green / blue curtain reveal */}
			{local < 15 ? (
				<>
					<div
						style={{
							position: 'absolute',
							left: 0,
							top: 0,
							width: 960,
							height: 1080,
							background: 'linear-gradient(140deg, #274734 0%, #141413 88%)',
							transform: `translateX(${-splitP * 100}%)`,
							zIndex: 70,
						}}
					/>
					<div
						style={{
							position: 'absolute',
							right: 0,
							top: 0,
							width: 960,
							height: 1080,
							background: 'linear-gradient(220deg, #163C66 0%, #141413 88%)',
							transform: `translateX(${splitP * 100}%)`,
							zIndex: 70,
						}}
					/>
				</>
			) : null}
		</AbsoluteFill>
	);
};
