import type {CSSProperties, FC} from 'react';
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
import {C, CLAMP, FONT, pop, seg, typedText} from './theme';
import {
	CaptionLaneScrim,
	ClaudeSpark,
	Dateline,
	Flash,
	InkStage,
	Kicker,
	MEDIA,
	PaperStage,
} from './ui';

const CLIP = staticFile(`${MEDIA}claude-3d-builds-unicorn-demo.mp4`);
const VIEWS_IMG = staticFile(
	`${MEDIA}claude-3d-builds-led-case-views.png`,
);
const PHYSICAL_IMG = staticFile(
	`${MEDIA}claude-3d-builds-unicorn-physical.jpg`,
);

/* ------------------------------------------------------------------ */
/* C1 + C2 — reveal title, flat cards folding into a 3D wireframe cube */
/* ------------------------------------------------------------------ */

const FlatCard: FC<{
	kind: 'dashboard' | 'deck' | 'table';
	index: number;
	local: number;
}> = ({kind, index, local}) => {
	const flipStart = 76 + index * 14;
	const flip = seg(local, flipStart, flipStart + 8, 0, 90, Easing.in(Easing.cubic));
	const vanish = seg(local, flipStart + 5, flipStart + 11, 1, 0);
	const baseRotate = [-5, 0, 5][index];
	const yOffset = [14, 0, 10][index];
	const enter = pop(local, 70 + index * 3);

	return (
		<div
			style={{
				width: 186,
				height: 132,
				position: 'relative',
				transform: `translateY(${yOffset}px) perspective(900px) rotate(${baseRotate}deg) rotateY(${flip}deg) scale(${0.94 + enter * 0.06})`,
				opacity: vanish * enter,
				flexShrink: 0,
			}}
		>
			{kind === 'dashboard' ? (
				<div
					style={{
						width: '100%',
						height: '100%',
						borderRadius: 16,
						background: C.card,
						border: `1px solid ${C.line}`,
						boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
						padding: 14,
						boxSizing: 'border-box',
					}}
				>
					<div style={{display: 'flex', gap: 4, marginBottom: 10}}>
						{['#E0674F', '#D9A441', '#5E9B72'].map((c) => (
							<div
								key={c}
								style={{width: 6, height: 6, borderRadius: '50%', background: c}}
							/>
						))}
					</div>
					<svg viewBox="0 0 158 84" style={{width: '100%', height: 84, display: 'block'}}>
						{[8, 19, 30, 41, 52, 63, 74].map((h, i) => (
							<rect
								key={i}
								x={6 + i * 22}
								y={80 - h}
								width={13}
								height={h}
								rx={3}
								fill={i === 4 ? C.clay : 'rgba(217,119,87,0.36)'}
							/>
						))}
					</svg>
				</div>
			) : null}

			{kind === 'deck' ? (
				<div
					style={{
						width: '100%',
						height: '100%',
						borderRadius: 16,
						background: '#EAF1F8',
						border: '1px solid rgba(63,127,196,0.25)',
						boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
						padding: '16px 18px',
						boxSizing: 'border-box',
					}}
				>
					<div
						style={{
							fontFamily: FONT.serif,
							fontSize: 42,
							lineHeight: 0.9,
							color: '#233B57',
						}}
					>
						5.6
					</div>
					<div
						style={{
							height: 5,
							width: 74,
							borderRadius: 4,
							background: C.sonnet,
							marginTop: 12,
						}}
					/>
					{[104, 86, 62].map((w, i) => (
						<div
							key={i}
							style={{
								height: 5,
								width: w,
								borderRadius: 4,
								background: 'rgba(35,59,87,0.22)',
								marginTop: 9,
							}}
						/>
					))}
				</div>
			) : null}

			{kind === 'table' ? (
				<div
					style={{
						width: '100%',
						height: '100%',
						borderRadius: 16,
						background: C.card,
						border: `1px solid ${C.line}`,
						boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
						padding: 14,
						boxSizing: 'border-box',
					}}
				>
					<div
						style={{
							display: 'grid',
							gridTemplateColumns: '1.3fr 1fr 1fr',
							gap: 6,
							height: '100%',
						}}
					>
						{Array.from({length: 15}).map((_, i) => (
							<div
								key={i}
								style={{
									borderRadius: 4,
									background:
										i % 3 === 0
											? 'rgba(94,125,104,0.28)'
											: i < 3
												? 'rgba(20,20,19,0.72)'
												: 'rgba(20,20,19,0.09)',
								}}
							/>
						))}
					</div>
				</div>
			) : null}
		</div>
	);
};

const WireCube: FC<{p: number; spin: number}> = ({p, spin}) => (
	<svg
		width={236}
		height={236}
		viewBox="0 0 236 236"
		style={{
			overflow: 'visible',
			transform: `scale(${0.4 + p * 0.6}) rotate(${spin}deg)`,
			opacity: p,
			filter: 'drop-shadow(0 0 22px rgba(217,119,87,0.45))',
		}}
	>
		{/* Back face */}
		<path
			d="M70 52 H176 V158 H70 Z"
			fill="none"
			stroke={C.clay}
			strokeWidth={3}
			opacity={0.45}
			strokeLinejoin="round"
		/>
		{/* Connectors */}
		{[
			[36, 88, 70, 52],
			[200, 88, 176, 52],
			[200, 194, 176, 158],
			[36, 194, 70, 158],
		].map(([x1, y1, x2, y2], i) => (
			<line
				key={i}
				x1={x1}
				y1={y1}
				x2={x2}
				y2={y2}
				stroke={C.clay}
				strokeWidth={3}
				strokeLinecap="round"
				opacity={0.8}
			/>
		))}
		{/* Front face */}
		<path
			d="M36 88 H142 V194 H36 Z"
			fill="rgba(217,119,87,0.08)"
			stroke={C.clay}
			strokeWidth={4.5}
			strokeLinejoin="round"
			pathLength={1}
			strokeDasharray={1}
			strokeDashoffset={1 - p}
		/>
		{/* Inner extrusions */}
		<path
			d="M70 158 L70 52 M176 158 L176 52 M142 194 L176 158"
			fill="none"
			stroke={C.clay}
			strokeWidth={2}
			opacity={0.35}
			strokeDasharray="4 6"
		/>
		{[
			[36, 88],
			[142, 88],
			[142, 194],
			[36, 194],
		].map(([cx, cy], i) => (
			<circle key={i} cx={cx} cy={cy} r={5.5} fill={C.white} stroke={C.clay} strokeWidth={3} />
		))}
	</svg>
);

const RevealBeat: FC = () => {
	const local = useCurrentFrame();
	const enterWindow = seg(local, 0, 14, 0, 1);
	const slideWindow = seg(local, 0, 24, 70, 0, Easing.out(Easing.cubic));
	const rotWindow = seg(local, 0, 24, 9, 0, Easing.out(Easing.cubic));
	const pushWindow = interpolate(local, [0, 138], [1, 1.035], {
		...CLAMP,
		easing: Easing.linear,
	});

	const c1Op = seg(local, 0, 14) * (1 - seg(local, 62, 76));
	const c1Shift = seg(local, 62, 78, 0, -24);
	const c2Op = seg(local, 66, 80) * (1 - seg(local, 132, 140));
	const cubeP = pop(local, 108, {damping: 15, stiffness: 130});
	const labelP = seg(local, 114, 128, 0, 1);

	return (
		<InkStage>
			{/* Left column */}
			<div style={{position: 'absolute', left: 0, top: 0, width: 790, height: 1080}}>
				{/* C1 title */}
				{c1Op > 0.001 ? (
					<div
						style={{
							position: 'absolute',
							left: 96,
							top: 208,
							opacity: c1Op,
							transform: `translateX(${c1Shift}px)`,
						}}
					>
						<div
							style={{
								display: 'inline-flex',
								alignItems: 'center',
								gap: 8,
								padding: '10px 20px',
								borderRadius: 999,
								background: C.clay,
								color: C.ink,
								fontFamily: FONT.sans,
								fontWeight: 700,
								fontSize: 18,
								letterSpacing: '0.08em',
								opacity: seg(local, 4, 14),
								transform: `translateY(${seg(local, 4, 16, 12, 0)}px)`,
								boxShadow: '0 14px 34px rgba(0,0,0,0.35)',
							}}
						>
							✦ NOW IN BETA
						</div>
						<div
							style={{
								fontFamily: FONT.serif,
								fontSize: 210,
								lineHeight: 0.82,
								letterSpacing: '-0.025em',
								color: C.white,
								marginTop: 24,
							}}
						>
							<div
								style={{
									opacity: seg(local, 8, 22),
									transform: `translateY(${seg(local, 8, 24, 46, 0)}px)`,
								}}
							>
								3D
							</div>
							<div
								style={{
									opacity: seg(local, 15, 29),
									transform: `translateY(${seg(local, 15, 31, 46, 0)}px)`,
								}}
							>
								Builds
							</div>
						</div>
						<div
							style={{
								marginTop: 26,
								fontFamily: FONT.serif,
								fontStyle: 'italic',
								fontSize: 36,
								color: 'rgba(250,249,245,0.76)',
								opacity: seg(local, 26, 40),
							}}
						>
							From prompt to physical object.
						</div>
						<div
							style={{
								marginTop: 18,
								height: 4,
								width: 420,
								borderRadius: 4,
								background: C.clay,
								transformOrigin: 'left center',
								transform: `scaleX(${seg(local, 28, 52, 0, 1, Easing.out(Easing.cubic))})`,
							}}
						/>
					</div>
				) : null}

				{/* C2 flat cards -> cube */}
				{c2Op > 0.001 ? (
					<div
						style={{
							position: 'absolute',
							left: 78,
							top: 176,
							width: 690,
							opacity: c2Op,
							transform: `translateY(${seg(local, 66, 80, 18, 0)}px)`,
						}}
					>
						<Kicker color={C.clay} size={15}>
							BEYOND FLAT UI
						</Kicker>

						{/* Cards row */}
						<div
							style={{
								display: 'flex',
								gap: 20,
								marginTop: 40,
								height: 160,
								alignItems: 'center',
							}}
						>
							<FlatCard kind="dashboard" index={0} local={local} />
							<FlatCard kind="deck" index={1} local={local} />
							<FlatCard kind="table" index={2} local={local} />
						</div>

						{/* Wire cube */}
						<div
							style={{
								height: 300,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								marginTop: 10,
							}}
						>
							<WireCube
								p={cubeP}
								spin={-12 + seg(local, 108, 140, 0, 10, Easing.linear)}
							/>
						</div>

						<div
							style={{
								marginTop: 14,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								gap: 14,
								opacity: labelP,
								transform: `translateY(${(1 - labelP) * 12}px)`,
								fontFamily: FONT.mono,
								fontWeight: 700,
								fontSize: 19,
								letterSpacing: '0.12em',
								color: C.white,
							}}
						>
							<span>2D ARTIFACTS</span>
							<span style={{color: C.clay}}>→</span>
							<span>3D BUILDS</span>
						</div>
					</div>
				) : null}
			</div>

			{/* Persistent official editor window (C1 + C2) */}
			<div
				style={{
					position: 'absolute',
					left: 820,
					top: 186,
					width: 1024,
					height: 576,
					borderRadius: 26,
					overflow: 'hidden',
					border: '1px solid rgba(250,249,245,0.28)',
					boxShadow: '0 46px 110px rgba(0,0,0,0.55)',
					background: '#F2EFE7',
					opacity: enterWindow,
					transform: `perspective(1600px) translateX(${slideWindow}px) rotateY(${rotWindow}deg) scale(${pushWindow})`,
					transformOrigin: '60% 50%',
				}}
			>
				<OffthreadVideo
					src={CLIP}
					muted
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			</div>

			<Dateline left="ANTHROPIC // CLAUDE 3D BUILDS" right="02 / 05" dark />
		</InkStage>
	);
};

/* ------------------------------------------------------------------ */
/* C3 — Prompt <-> 3D editor split screen                              */
/* ------------------------------------------------------------------ */

const PROMPT =
	'Design a winged unicorn toy that walks and flaps its wings when pushed. Gears only — home 3D-printer friendly.';

const PROGRESS_ROWS = [
	{label: 'PARTS', sub: 'Split into printable pieces', at: 180},
	{label: 'PHYSICS', sub: 'Gears and motion rules', at: 204},
	{label: 'PRINT CHECK', sub: 'Snap-fit and tolerances', at: 228},
];

const CheckMark: FC<{p: number}> = ({p}) => (
	<svg width="20" height="20" viewBox="0 0 24 24">
		<path
			d="M5 12.5l4.2 4.2L19 7"
			fill="none"
			stroke="#3F7A52"
			strokeWidth="3.2"
			strokeLinecap="round"
			strokeLinejoin="round"
			pathLength={1}
			strokeDasharray={1}
			strokeDashoffset={1 - Math.min(1, p)}
		/>
	</svg>
);

const PIN_MARKERS = [
	{label: 'gears', left: '43%', top: '41%', at: 234},
	{label: 'snap-fit', left: '61%', top: '55%', at: 240},
	{label: 'wheels', left: '47%', top: '70%', at: 258},
];

const C3Editor: FC = () => {
	const c3 = useCurrentFrame(); // 0 at scene local 138
	const c3Start = 138;
	const scale = interpolate(c3, [0, 131], [1.045, 1.0], {
		...CLAMP,
		easing: Easing.out(Easing.cubic),
	});
	return (
		<AbsoluteFill style={{background: '#F2EFE7'}}>
			<AbsoluteFill style={{transform: `scale(${scale})`}}>
				<OffthreadVideo
					src={CLIP}
					muted
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			</AbsoluteFill>
			{PIN_MARKERS.map((marker, i) => {
				const at = marker.at - c3Start;
				const p = pop(c3, at, {damping: 13, stiffness: 190});
				if (c3 < at) return null;
				const ring = ((c3 - at) % 36) / 36;
				return (
					<div
						key={marker.label}
						style={{
							position: 'absolute',
							left: marker.left,
							top: marker.top,
							width: 0,
							height: 0,
						}}
					>
						<div
							style={{
								position: 'absolute',
								left: -10 - ring * 22,
								top: -10 - ring * 22,
								width: 20 + ring * 44,
								height: 20 + ring * 44,
								borderRadius: '50%',
								border: '2px solid rgba(217,119,87,0.55)',
								opacity: 1 - ring,
							}}
						/>
						<div
							style={{
								position: 'absolute',
								left: -8,
								top: -8,
								width: 16,
								height: 16,
								borderRadius: '50%',
								background: C.clay,
								border: '2px solid #FAF9F5',
								boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
								transform: `scale(${p})`,
							}}
						/>
						<div
							style={{
								position: 'absolute',
								left: 18,
								top: -15,
								padding: '6px 12px',
								borderRadius: 9,
								background: 'rgba(20,20,19,0.9)',
								color: C.white,
								fontFamily: FONT.mono,
								fontWeight: 700,
								fontSize: 14,
								letterSpacing: '0.02em',
								whiteSpace: 'nowrap',
								opacity: Math.min(1, p),
								transform: `translateX(${(1 - p) * -10}px) scale(${i === 1 ? 1 : 1})`,
								boxShadow: '0 8px 20px rgba(0,0,0,0.25)',
							}}
						>
							{marker.label}
						</div>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

const PromptBeat: FC = () => {
	const local = useCurrentFrame();
	const enter = seg(local, 138, 150, 0, 1, Easing.out(Easing.cubic));
	const shown = typedText(PROMPT, local, 142, 174);

	return (
		<InkStage>
			{/* Left chat panel */}
			<div
				style={{
					position: 'absolute',
					left: 72,
					top: 132,
					width: 608,
					height: 688,
					borderRadius: 28,
					background: C.paper,
					color: C.ink,
					overflow: 'hidden',
					boxShadow: '0 40px 90px rgba(0,0,0,0.45)',
					border: '1px solid rgba(250,249,245,0.3)',
					opacity: enter,
					transform: `translateY(${(1 - enter) * 26}px)`,
				}}
			>
				{/* Header */}
				<div
					style={{
						height: 76,
						display: 'flex',
						alignItems: 'center',
						gap: 12,
						padding: '0 28px',
						borderBottom: '1px solid rgba(20,20,19,0.08)',
					}}
				>
					<ClaudeSpark size={26} />
					<span
						style={{
							fontFamily: FONT.serif,
							fontSize: 36,
							letterSpacing: '-0.01em',
							color: C.ink,
						}}
					>
						Claude
					</span>
					<span
						style={{
							marginLeft: 'auto',
							padding: '6px 12px',
							borderRadius: 999,
							background: 'rgba(217,119,87,0.14)',
							color: C.clayDeep,
							fontFamily: FONT.mono,
							fontWeight: 700,
							fontSize: 12,
							letterSpacing: '0.13em',
						}}
					>
						3D BUILD
					</span>
				</div>

				<div style={{padding: '22px 28px 0'}}>
					{/* Prompt bubble */}
					<div
						style={{
							height: 226,
							boxSizing: 'border-box',
							borderRadius: 20,
							background: C.card,
							border: `1px solid ${C.line}`,
							padding: '18px 20px',
						}}
					>
						<div
							style={{
								fontFamily: FONT.mono,
								fontWeight: 600,
								fontSize: 12,
								letterSpacing: '0.16em',
								color: C.muted,
								marginBottom: 10,
							}}
						>
							PROMPT
						</div>
						<div
							style={{
								fontFamily: FONT.sans,
								fontWeight: 500,
								fontSize: 24,
								lineHeight: 1.36,
								color: C.ink,
								letterSpacing: '-0.01em',
							}}
						>
							{shown}
							<span
								style={{
									display: 'inline-block',
									width: 3,
									height: 24,
									marginLeft: 3,
									verticalAlign: -4,
									background: C.clay,
									opacity: local < 176 ? 1 : 0,
								}}
							/>
						</div>
					</div>

					{/* Progress rows */}
					<div
						style={{
							marginTop: 22,
							display: 'flex',
							flexDirection: 'column',
							gap: 12,
						}}
					>
						{PROGRESS_ROWS.map((row, i) => {
							const rowIn = seg(local, 148 + i * 8, 162 + i * 8);
							const check = Math.min(
								1,
								pop(local, row.at, {damping: 14, stiffness: 190}),
							);
							const done = local >= row.at;
							return (
								<div
									key={row.label}
									style={{
										height: 80,
										boxSizing: 'border-box',
										borderRadius: 18,
										background: done ? '#F7F4EC' : 'rgba(247,244,236,0.6)',
										border: `1px solid ${done ? 'rgba(99,165,119,0.32)' : 'rgba(20,20,19,0.07)'}`,
										display: 'flex',
										alignItems: 'center',
										gap: 14,
										padding: '0 18px',
										opacity: rowIn,
										transform: `translateY(${(1 - rowIn) * 14}px)`,
									}}
								>
									<div style={{flex: 1}}>
										<div
											style={{
												fontFamily: FONT.mono,
												fontWeight: 700,
												fontSize: 15,
												letterSpacing: '0.10em',
												color: C.ink,
											}}
										>
											{row.label}
										</div>
										<div
											style={{
												fontFamily: FONT.sans,
												fontWeight: 500,
												fontSize: 15,
												color: C.muted,
												marginTop: 3,
											}}
										>
											{row.sub}
										</div>
									</div>
									<div
										style={{
											width: 36,
											height: 36,
											borderRadius: '50%',
											display: 'flex',
											alignItems: 'center',
											justifyContent: 'center',
											background: done ? 'rgba(99,165,119,0.16)' : 'transparent',
											border: done ? 'none' : '2px solid rgba(20,20,19,0.16)',
											transform: done ? `scale(${0.8 + check * 0.2})` : undefined,
										}}
									>
										<CheckMark p={check} />
									</div>
								</div>
							);
						})}
					</div>
				</div>
			</div>

			{/* Right official editor window with its own fresh clip timeline */}
			<div
				style={{
					position: 'absolute',
					left: 716,
					top: 156,
					width: 1132,
					height: 637,
					borderRadius: 28,
					overflow: 'hidden',
					border: '1px solid rgba(250,249,245,0.16)',
					boxShadow: '0 46px 110px rgba(0,0,0,0.55)',
					background: '#F2EFE7',
					opacity: seg(local, 136, 148),
					transform: `translateX(${seg(local, 136, 152, 34, 0, Easing.out(Easing.cubic))}px)`,
				}}
			>
				<Sequence from={138} durationInFrames={132}>
					<C3Editor />
				</Sequence>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 72,
					bottom: 22,
					opacity: 0,
				}}
			/>
			<Dateline left="CLAUDE 3D BUILDS // IN THE BROWSER" right="03 / 05" dark />
		</InkStage>
	);
};

/* ------------------------------------------------------------------ */
/* C4 — finished LED sign -> exploded parts -> stress test -> insert   */
/* ------------------------------------------------------------------ */

const CAM_FRAMES = [270, 294, 300, 318, 324, 348];
const CAM_CX = [1005, 1020, 590, 596, 1502, 1510];
const CAM_CY = [548, 552, 1420, 1424, 1425, 1430];
const CAM_S = [1.08, 1.15, 2.05, 2.13, 2.05, 2.15];

const ViewPanBeat: FC<{local: number}> = ({local}) => {
	const camOpts = {...CLAMP, easing: Easing.inOut(Easing.cubic)};
	const cx = interpolate(local, CAM_FRAMES, CAM_CX, camOpts);
	const cy = interpolate(local, CAM_FRAMES, CAM_CY, camOpts);
	const s = interpolate(local, CAM_FRAMES, CAM_S, camOpts);

	const stage =
		local < 300
			? {label: 'FINISHED DESIGN', start: 270}
			: local < 324
				? {label: 'EXPLODED PARTS', start: 300}
				: {label: 'STRESS TEST · 0.886 mm', start: 324};
	const badge = pop(local, stage.start);
	const firstStage = local < 300;

	return (
		<PaperStage>
			{/* Official three-view board, camera-cropped */}
			<Img
				src={VIEWS_IMG}
				style={{
					position: 'absolute',
					left: 0,
					top: 0,
					width: 2072,
					height: 1783,
					maxWidth: 'none',
					transformOrigin: '0 0',
					transform: `translate(${960 - cx * s}px, ${540 - cy * s}px) scale(${s})`,
				}}
			/>

			{/* Clean caption lane */}
			<CaptionLaneScrim color="paper" strength={0.94} />

			{/* Stage label */}
			<div
				key={stage.label}
				style={{
					position: 'absolute',
					left: 48,
					top: 42,
					display: 'inline-flex',
					alignItems: 'center',
					gap: 10,
					padding: '12px 20px',
					borderRadius: 999,
					background: 'rgba(20,20,19,0.9)',
					color: C.white,
					fontFamily: FONT.mono,
					fontWeight: 700,
					fontSize: 16,
					letterSpacing: '0.12em',
					boxShadow: '0 14px 34px rgba(20,20,19,0.25)',
					opacity: Math.min(1, local - stage.start + 1),
					transform: `translateY(${(1 - Math.min(1, badge)) * -12}px) scale(${0.94 + Math.min(1, badge) * 0.06})`,
					transformOrigin: 'left center',
				}}
			>
				<span
					style={{
						width: 9,
						height: 9,
						borderRadius: '50%',
						background: C.clay,
					}}
				/>
				{stage.label}
			</div>

			{firstStage ? <Dateline left="CLAUDE 3D BUILDS // PHYSICAL CHECKS" right="03 / 05" /> : null}

			{/* Step ticks bottom-right (above caption lane) */}
			<div
				style={{
					position: 'absolute',
					right: 48,
					top: 48,
					display: 'flex',
					gap: 8,
					alignItems: 'center',
					padding: '10px 14px',
					borderRadius: 999,
					background: 'rgba(250,249,245,0.86)',
					border: '1px solid rgba(20,20,19,0.08)',
				}}
			>
				{[0, 1, 2].map((i) => {
					const active = local < 300 ? i === 0 : local < 324 ? i === 1 : i === 2;
					return (
						<div
							key={i}
							style={{
								width: active ? 26 : 9,
								height: 9,
								borderRadius: 999,
								background: active ? C.clay : 'rgba(20,20,19,0.18)',
							}}
						/>
					);
				})}
			</div>
		</PaperStage>
	);
};

const PrintReadyInsert: FC<{local: number}> = ({local}) => {
	const p = seg(local, 348, 364, 0, 1, Easing.out(Easing.cubic));
	const scale = interpolate(local, [348, 369], [1.06, 1.0], {
		...CLAMP,
		easing: Easing.out(Easing.cubic),
	});
	const chips = ['STL', '3MF', 'STEP'];
	return (
		<AbsoluteFill style={{backgroundColor: C.paper, overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `scale(${scale})`}}>
				<Img
					src={PHYSICAL_IMG}
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			</AbsoluteFill>

			{/* Legibility scrims */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 0,
					height: 190,
					background:
						'linear-gradient(to bottom, rgba(240,238,230,0.55), rgba(240,238,230,0))',
				}}
			/>
			<CaptionLaneScrim color="paper" strength={0.95} />

			<div
				style={{
					position: 'absolute',
					left: 48,
					top: 42,
					display: 'inline-flex',
					alignItems: 'center',
					gap: 10,
					padding: '12px 20px',
					borderRadius: 999,
					background: C.clay,
					color: C.ink,
					fontFamily: FONT.mono,
					fontWeight: 700,
					fontSize: 16,
					letterSpacing: '0.12em',
					boxShadow: '0 14px 34px rgba(20,20,19,0.25)',
					opacity: p,
					transform: `scale(${0.92 + p * 0.08})`,
					transformOrigin: 'left center',
				}}
			>
				✦ PRINT READY
			</div>

			<div
				style={{
					position: 'absolute',
					right: 48,
					top: 42,
					display: 'flex',
					gap: 10,
				}}
			>
				{chips.map((chip, i) => {
					const cp = pop(local, 351 + i * 2);
					return (
						<div
							key={chip}
							style={{
								padding: '12px 18px',
								borderRadius: 999,
								background: 'rgba(250,249,245,0.92)',
								border: '1px solid rgba(20,20,19,0.12)',
								fontFamily: FONT.mono,
								fontWeight: 700,
								fontSize: 16,
								letterSpacing: '0.12em',
								color: C.ink,
								opacity: cp,
								transform: `scale(${0.85 + cp * 0.15})`,
							}}
						>
							{chip}
						</div>
					);
				})}
			</div>

			<Flash at={local - 348} duration={6} color={C.white} peak={0.8} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* C5 — brackets / enclosures / structural layouts                     */
/* ------------------------------------------------------------------ */

const DrawIcon: FC<{kind: 'bracket' | 'enclosure' | 'layout'; p: number}> = ({
	kind,
	p,
}) => {
	const common = {
		fill: 'none',
		stroke: C.white,
		strokeWidth: 3.6,
		strokeLinecap: 'round' as const,
		strokeLinejoin: 'round' as const,
		pathLength: 1,
		strokeDasharray: 1,
		strokeDashoffset: 1 - Math.min(1, p),
	};
	return (
		<svg width={48} height={48} viewBox="0 0 80 80">
			{kind === 'bracket' ? (
				<>
					<path d="M20 14 H56 M20 14 V64 M20 44 H44" {...common} />
					<path d="M56 54 v14 h-14" {...common} stroke={C.clay} strokeWidth={3.6} />
					<circle cx={38} cy={28} r={4} {...common} stroke={C.clay} strokeWidth={3} />
				</>
			) : null}
			{kind === 'enclosure' ? (
				<>
					<rect x={12} y={18} width={56} height={44} rx={7} {...common} />
					<path d="M12 32 H68" {...common} />
					<path d="M22 24.5 h6 M56 50 h6" {...common} stroke={C.clay} />
					<circle cx={32} cy={50} r={4} {...common} stroke={C.clay} strokeWidth={3} />
				</>
			) : null}
			{kind === 'layout' ? (
				<>
					<rect x={12} y={16} width={56} height={48} rx={4} {...common} />
					<path d="M40 16 V64 M12 40 H68" {...common} />
					<path d="M23 28 h8 M23 52 h8 M49 52 h8" {...common} stroke={C.clay} strokeWidth={3.2} />
				</>
			) : null}
		</svg>
	);
};

const TAGS: {label: string; kind: 'bracket' | 'enclosure' | 'layout'; at: number}[] = [
	{label: 'BRACKETS', kind: 'bracket', at: 375},
	{label: 'ENCLOSURES', kind: 'enclosure', at: 396},
	{label: 'STRUCTURAL LAYOUTS', kind: 'layout', at: 417},
];

const UseCasesBeat: FC = () => {
	const local = useCurrentFrame();
	const windowIn = seg(local, 369, 385, 0, 1, Easing.out(Easing.cubic));
	const subIn = seg(local, 424, 438, 0, 1);

	return (
		<InkStage>
			{/* Right official editor clip, fresh timeline */}
			<div
				style={{
					position: 'absolute',
					left: 824,
					top: 200,
					width: 1024,
					height: 576,
					borderRadius: 26,
					overflow: 'hidden',
					border: '1px solid rgba(250,249,245,0.2)',
					boxShadow: '0 46px 110px rgba(0,0,0,0.55)',
					background: '#F2EFE7',
					opacity: windowIn,
					transform: `translateY(${(1 - windowIn) * 28}px) scale(${0.97 + windowIn * 0.03})`,
				}}
			>
				<Sequence from={369} durationInFrames={83}>
					<UseCaseClip />
				</Sequence>
			</div>

			{/* Left tags */}
			<div style={{position: 'absolute', left: 96, top: 182, width: 700}}>
				<div style={{marginBottom: 18, ...rise3(local, 372, 20)}}>
					<Kicker color={C.clay} size={15}>
						WHAT YOU CAN BUILD
					</Kicker>
				</div>
				{TAGS.map((tag) => {
					const p = pop(local, tag.at);
					if (local < tag.at) return null;
					const draw = seg(local, tag.at, tag.at + 18, 0, 1, Easing.out(Easing.cubic));
					return (
						<div
							key={tag.label}
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: 22,
								marginBottom: 24,
								opacity: Math.min(1, (local - tag.at) / 6),
								transform: `translateX(${(1 - p) * -34}px)`,
							}}
						>
							<div
								style={{
									width: 86,
									height: 86,
									flexShrink: 0,
									borderRadius: 24,
									background: 'rgba(250,249,245,0.06)',
									border: '1px solid rgba(250,249,245,0.18)',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
								}}
							>
								<DrawIcon kind={tag.kind} p={draw} />
							</div>
							<div style={{flex: 1}}>
								<div
									style={{
										fontFamily: FONT.sans,
										fontWeight: 700,
										fontSize: 45,
										lineHeight: 1,
										letterSpacing: '-0.015em',
										color: C.white,
										whiteSpace: 'nowrap',
									}}
								>
									{tag.label}
								</div>
								<div
									style={{
										marginTop: 12,
										height: 4,
										borderRadius: 4,
										background: C.clay,
										transformOrigin: 'left center',
										transform: `scaleX(${draw})`,
									}}
								/>
							</div>
						</div>
					);
				})}

				<div
					style={{
						marginTop: 10,
						fontFamily: FONT.serif,
						fontStyle: 'italic',
						fontSize: 38,
						color: 'rgba(250,249,245,0.8)',
						opacity: subIn,
						transform: `translateY(${(1 - subIn) * 14}px)`,
					}}
				>
					Inspect it in your browser.
				</div>
			</div>

			<Dateline left="CLAUDE 3D BUILDS // USE CASES" right="03 / 05" dark />
		</InkStage>
	);
};

const rise3 = (local: number, start: number, dist = 22): CSSProperties => {
	const p = seg(local, start, start + 14);
	return {opacity: p, transform: `translateY(${(1 - p) * dist}px)`};
};

const UseCaseClip: FC = () => {
	const f = useCurrentFrame();
	const scale = interpolate(f, [0, 82], [1.045, 1.0], {
		...CLAMP,
		easing: Easing.out(Easing.cubic),
	});
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${scale})`}}>
				<OffthreadVideo
					src={CLIP}
					muted
					style={{width: '100%', height: '100%', objectFit: 'cover'}}
				/>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Scene C — 3D Builds, 24.0–38.8 s (444 frames + 8 overlap)           */
/* ------------------------------------------------------------------ */

export const ThreeDScene: FC = () => {
	const local = useCurrentFrame();

	return (
		<AbsoluteFill style={{backgroundColor: C.ink}}>
			{local < 138 ? <RevealBeat /> : null}
			{local >= 138 && local < 270 ? <PromptBeat /> : null}
			{local >= 270 && local < 369 ? (
				<AbsoluteFill>
					{local < 348 ? <ViewPanBeat local={local} /> : <PrintReadyInsert local={local} />}
				</AbsoluteFill>
			) : null}
			{local >= 369 ? <UseCasesBeat /> : null}

			{local >= 270 && local < 276 ? (
				<Flash at={local - 270} duration={6} color={C.paper} peak={0.55} />
			) : null}
			{local >= 369 && local < 375 ? (
				<Flash at={local - 369} duration={6} color={C.ink} peak={0.4} />
			) : null}
		</AbsoluteFill>
	);
};
