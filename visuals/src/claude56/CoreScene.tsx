import type {CSSProperties, FC} from 'react';
import {
	AbsoluteFill,
	Easing,
	Img,
	interpolate,
	interpolateColors,
	staticFile,
	useCurrentFrame,
} from 'remotion';
import {C, CLAMP, FONT, pop, progress, seg} from './theme';
import {ClaudeSpark, Kicker, MEDIA, PaperStage} from './ui';

const TERM = {left: 84, top: 138, width: 1112, height: 660};
const RIGHT = {left: 1246, top: 138, width: 590, height: 660};

/* ------------------------------------------------------------------ */
/* Terminal code rows                                                  */
/* ------------------------------------------------------------------ */

type DiffKind = 'file' | 'ctx' | 'del' | 'add';

const DIFF_ROWS: {kind: DiffKind; text: string; at: number}[] = [
	{kind: 'file', text: 'session.ts', at: 14},
	{kind: 'ctx', text: '  export async function getSession(req) {', at: 18},
	{kind: 'del', text: '-   return cache.get(req.cookie);', at: 22},
	{kind: 'add', text: '+   const raw = await verify(req.cookie);', at: 26},
	{kind: 'add', text: '+   return issueSession(raw.userId);', at: 30},
	{kind: 'file', text: 'route.ts', at: 36},
	{kind: 'ctx', text: '  export async function POST(req) {', at: 40},
	{kind: 'del', text: '-   const user = await legacyAuth(req);', at: 44},
	{kind: 'add', text: '+   const user = await requireSession(req);', at: 48},
	{kind: 'file', text: 'retry.ts', at: 54},
	{kind: 'ctx', text: '  export async function withRetry(job) {', at: 58},
	{kind: 'del', text: '-   return job();', at: 62},
	{kind: 'add', text: '+   return retry(job, { attempts: 3, backoff: "exp" });', at: 66},
	{kind: 'ctx', text: '  }', at: 70},
];

const QUICK_ROWS: {kind: DiffKind; text: string; at: number}[] = [
	{kind: 'file', text: 'retry.ts', at: 2},
	{kind: 'ctx', text: '  export async function getUser(id: string) {', at: 6},
	{kind: 'del', text: '-   return withRetry(() => fetchUser(id));', at: 10},
	{kind: 'add', text: '+   return withRetry(() => fetchUser(id), {', at: 14},
	{kind: 'add', text: '+     attempts: 3,', at: 18},
	{kind: 'add', text: "+     backoff: 'exponential',", at: 22},
	{kind: 'add', text: '+   });', at: 26},
	{kind: 'ctx', text: '  }', at: 30},
];

const ROW_TINT: Record<Exclude<DiffKind, 'file'>, CSSProperties> = {
	ctx: {color: '#B9B4A8'},
	del: {
		color: '#F3AD96',
		backgroundColor: 'rgba(217,103,78,0.13)',
		borderLeft: '3px solid #D5674E',
	},
	add: {
		color: '#A7DCB2',
		backgroundColor: 'rgba(99,165,119,0.14)',
		borderLeft: '3px solid #6FB37F',
	},
};

const CodeRow: FC<{
	kind: DiffKind;
	text: string;
	appear: number;
}> = ({kind, text, appear}) => {
	if (appear <= 0) return null;
	if (kind === 'file') {
		return (
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 10,
					marginTop: 8,
					marginBottom: 2,
					opacity: appear,
					transform: `translateX(${(1 - appear) * 10}px)`,
				}}
			>
				<span
					style={{
						fontFamily: FONT.mono,
						fontWeight: 700,
						fontSize: 15,
						color: '#E4B7A5',
						letterSpacing: '0.08em',
					}}
				>
					▸ {text}
				</span>
				<div style={{flex: 1, height: 1, background: 'rgba(250,249,245,0.09)'}} />
			</div>
		);
	}
	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				height: 29,
				margin: '1px 0',
				padding: '0 12px',
				borderRadius: 6,
				opacity: appear,
				transform: `translateX(${(1 - appear) * 10}px)`,
				fontFamily: FONT.mono,
				fontWeight: 600,
				fontSize: 19,
				letterSpacing: '-0.01em',
				whiteSpace: 'pre',
				...ROW_TINT[kind],
			}}
		>
			{text}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Architecture graph (tangled -> clean tree)                          */
/* ------------------------------------------------------------------ */

type Pt = [number, number];
const GRAPH_TANGLED: Record<string, Pt> = {
	route: [540, 74],
	auth: [162, 182],
	cache: [850, 156],
	session: [430, 252],
	retry: [762, 330],
	queue: [250, 372],
	db: [566, 392],
};
const GRAPH_CLEAN: Record<string, Pt> = {
	route: [525, 66],
	auth: [255, 186],
	cache: [800, 186],
	session: [120, 340],
	retry: [388, 340],
	queue: [660, 340],
	db: [888, 340],
};
const GRAPH_EDGES: [string, string][] = [
	['route', 'auth'],
	['route', 'cache'],
	['auth', 'session'],
	['auth', 'retry'],
	['cache', 'queue'],
	['cache', 'db'],
];
const GRAPH_TANGLE_EXTRAS: [string, string][] = [
	['session', 'cache'],
	['retry', 'queue'],
	['auth', 'db'],
];
const GRAPH_ORDER = ['route', 'auth', 'cache', 'session', 'retry', 'queue', 'db'];

const GraphLayer: FC<{local: number}> = ({local}) => {
	const p = progress(local, 432, 492, Easing.inOut(Easing.cubic));
	const pos = (id: string): Pt => {
		const a = GRAPH_TANGLED[id];
		const b = GRAPH_CLEAN[id];
		return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
	};
	const edgeColor = interpolateColors(p, [0, 1], [C.muted, '#8FC79B']);
	const nodeFill = interpolateColors(p, [0, 1], ['#22211E', '#1D2B23']);
	const nodeStroke = interpolateColors(p, [0, 1], ['#4A4741', '#60916F']);
	const label = local < 432 ? 'tangled' : local < 496 ? 'resolving…' : 'clean tree';

	return (
		<AbsoluteFill style={{padding: '16px 28px'}}>
			<div
				style={{
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					marginBottom: 4,
				}}
			>
				<span
					style={{
						fontFamily: FONT.mono,
						fontWeight: 600,
						fontSize: 14,
						letterSpacing: '0.14em',
						color: 'rgba(250,249,245,0.42)',
					}}
				>
					MODULE GRAPH
				</span>
				<span
					style={{
						fontFamily: FONT.mono,
						fontWeight: 600,
						fontSize: 14,
						letterSpacing: '0.08em',
						color: local >= 496 ? C.greenBright : 'rgba(250,249,245,0.42)',
					}}
				>
					{label}
				</span>
			</div>
			<svg
				viewBox="0 0 1056 430"
				style={{width: '100%', height: 430, overflow: 'visible', display: 'block'}}
			>
				{GRAPH_TANGLE_EXTRAS.map(([a, b]) => {
					const pa = pos(a);
					const pb = pos(b);
					return (
						<line
							key={`x-${a}-${b}`}
							x1={pa[0]}
							y1={pa[1]}
							x2={pb[0]}
							y2={pb[1]}
							stroke="#807B71"
							strokeWidth={2}
							opacity={(1 - p) * 0.55}
						/>
					);
				})}
				{GRAPH_EDGES.map(([a, b]) => {
					const pa = pos(a);
					const pb = pos(b);
					return (
						<line
							key={`${a}-${b}`}
							x1={pa[0]}
							y1={pa[1]}
							x2={pb[0]}
							y2={pb[1]}
							stroke={edgeColor}
							strokeWidth={2.5}
							opacity={0.88}
						/>
					);
				})}
				{GRAPH_ORDER.map((id) => {
					const [x, y] = pos(id);
					return (
						<g key={id}>
							<rect
								x={x - 68}
								y={y - 22}
								width={136}
								height={44}
								rx={13}
								fill={nodeFill}
								stroke={nodeStroke}
								strokeWidth={1.6}
							/>
							<text
								x={x}
								y={y + 5.5}
								textAnchor="middle"
								fontFamily={FONT.mono}
								fontWeight={600}
								fontSize={16}
								fill="#F3EFE5"
							>
								{id}
							</text>
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Terminal window                                                     */
/* ------------------------------------------------------------------ */

const Terminal: FC<{local: number}> = ({local}) => {
	const diffOpacity = seg(local, 0, 10, 0, 1) * (1 - seg(local, 244, 256));
	const quickOpacity = seg(local, 246, 258) * (1 - seg(local, 386, 398));
	const graphOpacity = seg(local, 388, 400);

	const tabs =
		local >= 388
			? ['session.ts', 'route.ts', 'architecture.map']
			: ['session.ts', 'route.ts', 'retry.ts'];
	const activeTab = local < 36 ? 0 : local < 54 ? 1 : 2;

	// Footer status
	let footerLeft = 'branch: main';
	let footerRight = '';
	let footerColor: string = C.greenBright;
	let footerBg = 'transparent';
	let pulse = 1;
	if (local < 252) {
		footerLeft = local >= 70 ? '3 files changed' : 'refactoring…';
		footerRight = local >= 70 ? '✓ 42 passed' : '';
		if (local >= 194 && local < 224) {
			pulse = 1 + 0.09 * Math.sin(((local - 194) / 30) * Math.PI);
		}
		if (local >= 70) footerBg = 'rgba(99,165,119,0.16)';
	} else if (local < 388) {
		footerLeft = local >= 282 ? 'retry.ts · quick edit' : 'applying edit…';
		footerRight = local >= 292 ? '✓ quick edit applied' : '';
		if (local >= 292) footerBg = 'rgba(99,165,119,0.16)';
	} else {
		footerLeft = 'architecture.map';
		footerRight =
			local < 432
				? 'tracing dependencies…'
				: local < 496
					? 'resolving architecture…'
					: '✓ architecture stabilized';
		footerColor = local >= 496 ? C.greenBright : C.amber;
		footerBg = local >= 496 ? 'rgba(99,165,119,0.16)' : 'rgba(217,164,65,0.14)';
	}

	return (
		<div
			style={{
				position: 'absolute',
				left: TERM.left,
				top: TERM.top,
				width: TERM.width,
				height: TERM.height,
				borderRadius: 26,
				overflow: 'hidden',
				backgroundColor: '#171614',
				border: '1px solid rgba(20,20,19,0.55)',
				boxShadow:
					'0 34px 80px rgba(20,20,19,0.26), inset 0 1px 0 rgba(255,255,255,0.06)',
			}}
		>
			{/* Header */}
			<div
				style={{
					height: 56,
					background: C.inkSoft,
					borderBottom: '1px solid rgba(250,249,245,0.08)',
					display: 'flex',
					alignItems: 'center',
					padding: '0 22px',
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
				<div style={{width: 14}} />
				{tabs.map((tab, i) => {
					const active = i === activeTab;
					return (
						<div
							key={tab}
							style={{
								padding: '8px 16px',
								borderRadius: 9,
								background: active ? 'rgba(250,249,245,0.10)' : 'transparent',
								color: active ? C.white : 'rgba(250,249,245,0.42)',
								fontFamily: FONT.mono,
								fontWeight: 600,
								fontSize: 16,
								letterSpacing: '-0.01em',
							}}
						>
							{tab}
						</div>
					);
				})}
				<div
					style={{
						marginLeft: 'auto',
						display: 'flex',
						alignItems: 'center',
						gap: 9,
					}}
				>
					<ClaudeSpark size={17} />
					<span
						style={{
							fontFamily: FONT.sans,
							fontWeight: 500,
							fontSize: 16,
							color: 'rgba(250,249,245,0.62)',
						}}
					>
						Claude Code
					</span>
				</div>
			</div>

			{/* Content viewport */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 56,
					bottom: 46,
					overflow: 'hidden',
				}}
			>
				{/* Diff phase */}
				{diffOpacity > 0.001 ? (
					<div
						style={{
							position: 'absolute',
							inset: 0,
							padding: '16px 28px 10px',
							opacity: diffOpacity,
						}}
					>
						<div
							style={{
								fontFamily: FONT.mono,
								fontWeight: 600,
								fontSize: 19,
								color: 'rgba(250,249,245,0.5)',
								marginBottom: 8,
								display: 'flex',
								alignItems: 'center',
								gap: 10,
							}}
						>
							<span style={{color: C.clay}}>❯</span>
							<span style={{color: C.white}}>claude /refactor --all</span>
							<span
								style={{
									width: 11,
									height: 22,
									borderRadius: 2,
									background: C.clay,
									opacity: local < 16 ? 1 : 0,
								}}
							/>
						</div>
						{DIFF_ROWS.map((row) => (
							<CodeRow
								key={`${row.kind}-${row.at}`}
								kind={row.kind}
								text={row.text}
								appear={
									local >= row.at
										? seg(local, row.at, row.at + 6, 0, 1)
										: 0
								}
							/>
						))}
					</div>
				) : null}

				{/* Quick edit phase */}
				{quickOpacity > 0.001 ? (
					<div
						style={{
							position: 'absolute',
							inset: 0,
							padding: '16px 28px 10px',
							opacity: quickOpacity,
						}}
					>
						<div
							style={{
								fontFamily: FONT.mono,
								fontWeight: 600,
								fontSize: 19,
								color: 'rgba(250,249,245,0.5)',
								marginBottom: 8,
								display: 'flex',
								alignItems: 'center',
								gap: 10,
							}}
						>
							<span style={{color: C.clay}}>❯</span>
							<span style={{color: C.white}}>claude "tighten the retry helper"</span>
						</div>
						{QUICK_ROWS.map((row) => (
							<CodeRow
								key={`q-${row.kind}-${row.at}`}
								kind={row.kind}
								text={row.text}
								appear={
									local >= 250 + row.at
										? seg(local, 250 + row.at, 250 + row.at + 6, 0, 1)
										: 0
								}
							/>
						))}
						<div
							style={{
								marginTop: 18,
								display: 'inline-flex',
								alignItems: 'center',
								gap: 8,
								padding: '7px 14px',
								borderRadius: 999,
								background: 'rgba(99,165,119,0.16)',
								color: C.greenBright,
								fontFamily: FONT.mono,
								fontWeight: 700,
								fontSize: 16,
								opacity: seg(local, 292, 302),
								transform: `scale(${0.94 + 0.06 * seg(local, 292, 302)})`,
								transformOrigin: 'left center',
							}}
						>
							✓ quick edit applied
						</div>
					</div>
				) : null}

				{/* Graph phase */}
				{graphOpacity > 0.001 ? (
					<div
						style={{
							position: 'absolute',
							inset: 0,
							opacity: graphOpacity,
							transform: `scale(${0.97 + graphOpacity * 0.03})`,
							transformOrigin: '50% 45%',
						}}
					>
						<GraphLayer local={local} />
					</div>
				) : null}
			</div>

			{/* Footer status bar */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					bottom: 0,
					height: 46,
					background: '#1B1A17',
					borderTop: '1px solid rgba(250,249,245,0.07)',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					padding: '0 24px',
					fontFamily: FONT.mono,
					fontWeight: 600,
					fontSize: 15,
					color: 'rgba(250,249,245,0.45)',
				}}
			>
				<span>{footerLeft}</span>
				{footerRight ? (
					<span
						style={{
							display: 'inline-flex',
							alignItems: 'center',
							padding: '4px 12px',
							borderRadius: 999,
							background: footerBg,
							color: footerColor,
							transform: `scale(${pulse})`,
							transformOrigin: 'right center',
						}}
					>
						{footerRight}
					</span>
				) : null}
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Right column — insight + rollout cards                              */
/* ------------------------------------------------------------------ */

const SparkChart: FC<{local: number}> = ({local}) => {
	const p = progress(local, 34, 80, Easing.out(Easing.cubic));
	const d =
		'M 0 118 C 56 116 80 104 118 100 C 168 94 190 82 236 70 C 286 56 308 50 350 34 C 392 18 420 14 470 8';
	return (
		<svg
			viewBox="0 0 470 132"
			style={{width: '100%', height: 116, display: 'block', marginTop: 6}}
		>
			<defs>
				<linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1">
					<stop offset="0%" stopColor={C.clay} stopOpacity="0.30" />
					<stop offset="100%" stopColor={C.clay} stopOpacity="0" />
				</linearGradient>
			</defs>
			{[28, 58, 88, 118].map((y) => (
				<line
					key={y}
					x1={0}
					x2={470}
					y1={y}
					y2={y}
					stroke="rgba(20,20,19,0.08)"
					strokeDasharray="3 6"
				/>
			))}
			<path d={`${d} L 470 132 L 0 132 Z`} fill="url(#sparkFill)" opacity={p} />
			<path
				d={d}
				fill="none"
				stroke={C.clay}
				strokeWidth={4.5}
				strokeLinecap="round"
				pathLength={1}
				strokeDasharray={1}
				strokeDashoffset={1 - p}
			/>
			<circle
				cx={470}
				cy={8}
				r={6}
				fill={C.clay}
				opacity={seg(p, 0.92, 1, 0, 1)}
			/>
		</svg>
	);
};

const RolloutRow: FC<{
	local: number;
	at: number;
	label: string;
	sub: string;
	icon: 'spark' | 'api' | 'terminal';
}> = ({local, at, label, sub, icon}) => {
	const appear = seg(local, at, at + 12, 0, 1, Easing.out(Easing.cubic));
	const glow = local >= at ? 1 - seg(local, at + 10, at + 34) : 0;
	const check = Math.min(1, pop(local, at + 8, {damping: 14, stiffness: 180}));
	return (
		<div
			style={{
				height: 100,
				boxSizing: 'border-box',
				display: 'flex',
				alignItems: 'center',
				gap: 16,
				padding: '0 18px',
				borderRadius: 20,
				background: interpolateColors(glow, [0, 1], [C.paper, '#FBF1EA']),
				border: `2px solid ${interpolateColors(glow, [0, 1], [C.line, C.clay])}`,
				boxShadow: `0 12px 34px rgba(217,119,87,${0.16 * glow})`,
				opacity: appear,
				transform: `translateY(${(1 - appear) * 18}px)`,
			}}
		>
			<div
				style={{
					width: 52,
					height: 52,
					borderRadius: 15,
					background: 'rgba(217,119,87,0.12)',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					flexShrink: 0,
				}}
			>
				{icon === 'spark' ? (
					<ClaudeSpark size={28} />
				) : (
					<span
						style={{
							fontFamily: FONT.mono,
							fontWeight: 700,
							fontSize: 21,
							color: C.clayDeep,
						}}
					>
						{icon === 'api' ? '{ }' : '>_'}
					</span>
				)}
			</div>
			<div style={{flex: 1, minWidth: 0}}>
				<div
					style={{
						fontFamily: FONT.sans,
						fontWeight: 600,
						fontSize: 27,
						letterSpacing: '-0.02em',
						color: C.ink,
					}}
				>
					{label}
				</div>
				<div
					style={{
						fontFamily: FONT.mono,
						fontWeight: 600,
						fontSize: 13,
						letterSpacing: '0.14em',
						color: C.muted,
						marginTop: 3,
					}}
				>
					{sub}
				</div>
			</div>
			<div
				style={{
					width: 36,
					height: 36,
					borderRadius: '50%',
					background: 'rgba(99,165,119,0.16)',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					opacity: check,
					transform: `scale(${0.6 + check * 0.4})`,
				}}
			>
				<svg width="22" height="22" viewBox="0 0 24 24">
					<path
						d="M5 12.5l4.2 4.2L19 7"
						fill="none"
						stroke={C.green}
						strokeWidth="3"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</div>
		</div>
	);
};

const InsightCard: FC<{local: number}> = ({local}) => {
	const b1Op = seg(local, 8, 20) * (1 - seg(local, 78, 90));
	const b2Op = seg(local, 82, 94);
	const rise = (start: number, distance = 22): CSSProperties => {
		const p = seg(local, start, start + 14);
		return {opacity: p, transform: `translateY(${(1 - p) * distance}px)`};
	};

	return (
		<div
			style={{
				position: 'relative',
				width: '100%',
				height: '100%',
				borderRadius: 30,
				background: C.card,
				border: `1px solid ${C.line}`,
				boxShadow: '0 26px 70px rgba(20,20,19,0.10)',
				overflow: 'hidden',
			}}
		>
			{/* B1 — coding performance */}
			{b1Op > 0.001 ? (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						padding: '36px 38px 32px',
						opacity: b1Op,
						transform: `translateY(${seg(local, 78, 90, 0, -14)}px)`,
					}}
				>
					<Img
						src={staticFile(`${MEDIA}claude-code-wordmark.jpg`)}
						style={{
							width: 238,
							height: 125,
							objectFit: 'cover',
							borderRadius: 16,
							display: 'block',
							border: '1px solid rgba(20,20,19,0.06)',
						}}
					/>
					<div style={{marginTop: 24, ...rise(12)}}>
						<Kicker color={C.clayDeep} size={14}>
							CODING PERFORMANCE
						</Kicker>
					</div>
					<div
						style={{
							fontFamily: FONT.serif,
							fontSize: 94,
							lineHeight: 0.88,
							letterSpacing: '-0.02em',
							color: C.ink,
							marginTop: 10,
						}}
					>
						<div style={rise(14)}>Code,</div>
						<div style={rise(20)}>upgraded.</div>
					</div>
					<div
						style={{
							marginTop: 22,
							height: 174,
							boxSizing: 'border-box',
							borderRadius: 20,
							background: C.paper,
							border: `1px solid ${C.line}`,
							padding: '16px 18px 10px',
							position: 'relative',
							overflow: 'hidden',
							...rise(26),
						}}
					>
						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center',
							}}
						>
							<span
								style={{
									fontFamily: FONT.mono,
									fontWeight: 600,
									fontSize: 13,
									letterSpacing: '0.14em',
									color: C.muted,
								}}
							>
								MULTI-FILE REFACTOR
							</span>
							<span
								style={{
									width: 8,
									height: 8,
									borderRadius: '50%',
									background: C.clay,
									boxShadow: '0 0 0 4px rgba(217,119,87,0.14)',
								}}
							/>
						</div>
						<SparkChart local={local} />
					</div>
				</div>
			) : null}

			{/* B2 — rollout cards */}
			{b2Op > 0.001 ? (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						padding: '36px 38px 32px',
						opacity: b2Op,
						transform: `translateY(${seg(local, 82, 94, 14, 0)}px)`,
					}}
				>
					<div style={rise(84)}>
						<Kicker color={C.clayDeep} size={14}>
							ROLLING OUT
						</Kicker>
						<div
							style={{
								fontFamily: FONT.serif,
								fontSize: 72,
								lineHeight: 0.94,
								letterSpacing: '-0.015em',
								color: C.ink,
								marginTop: 8,
							}}
						>
							Everywhere
							<br />
							you build.
						</div>
					</div>
					<div
						style={{
							marginTop: 26,
							display: 'flex',
							flexDirection: 'column',
							gap: 14,
						}}
					>
						<RolloutRow
							local={local}
							at={103}
							label="Claude apps"
							sub="CLAUDE APPS"
							icon="spark"
						/>
						<RolloutRow
							local={local}
							at={136}
							label="API"
							sub="CLAUDE API"
							icon="api"
						/>
						<RolloutRow
							local={local}
							at={163}
							label="Claude Code"
							sub="CLAUDE CODE"
							icon="terminal"
						/>
					</div>
				</div>
			) : null}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Right column — Effort panel                                         */
/* ------------------------------------------------------------------ */

const EffortCard: FC<{local: number}> = ({local}) => {
	const value =
		local < 252
			? 0.5
			: local < 330
				? interpolate(local, [256, 296], [0.5, 0], {
						...CLAMP,
						easing: Easing.inOut(Easing.cubic),
					})
				: interpolate(local, [334, 404], [0, 1], {
						...CLAMP,
						easing: Easing.inOut(Easing.cubic),
					});

	const lowOp =
		1 - seg(value, 0.18, 0.32, 0, 1, Easing.inOut(Easing.quad));
	const highOp = seg(value, 0.68, 0.82, 0, 1, Easing.inOut(Easing.quad));
	const midOp = Math.max(0, 1 - lowOp - highOp);
	const activeStop = value < 0.25 ? 0 : value < 0.75 ? 1 : 2;
	const stabilize = seg(local, 498, 508, 0, 1);

	const zones = [
		{
			op: lowOp,
			label: 'LOW EFFORT',
			title: 'Quick edits',
			desc: 'Dial compute down for focused, fast changes.',
		},
		{
			op: midOp,
			label: 'MEDIUM EFFORT',
			title: 'Balanced compute',
			desc: 'Everyday coding with full support.',
		},
		{
			op: highOp,
			label: 'HIGH EFFORT',
			title: 'Heavy debugging',
			desc: 'Crank it up for nightmare architecture.',
		},
	];

	return (
		<div
			style={{
				position: 'relative',
				width: '100%',
				height: '100%',
				boxSizing: 'border-box',
				borderRadius: 30,
				background: C.card,
				border: `1px solid ${C.line}`,
				boxShadow: '0 26px 70px rgba(20,20,19,0.10)',
				padding: '34px 38px 30px',
				overflow: 'hidden',
			}}
		>
			<Kicker color={C.clayDeep} size={14}>
				ADJUSTABLE EFFORT
			</Kicker>
			<div
				style={{
					fontFamily: FONT.serif,
					fontSize: 104,
					lineHeight: 0.88,
					letterSpacing: '-0.02em',
					color: C.ink,
					marginTop: 8,
				}}
			>
				Effort
			</div>
			<div
				style={{
					fontFamily: FONT.sans,
					fontSize: 19,
					color: C.muted,
					marginTop: 12,
				}}
			>
				Dial compute to the task.
			</div>

			{/* Slider */}
			<div style={{marginTop: 28}}>
				<div
					style={{
						display: 'flex',
						justifyContent: 'space-between',
						marginBottom: 10,
						fontFamily: FONT.mono,
						fontWeight: 600,
						fontSize: 13,
						letterSpacing: '0.12em',
						color: C.muted,
					}}
				>
					<span style={{color: value < 0.25 ? C.ink : C.muted}}>QUICK EDITS</span>
					<span style={{color: value > 0.75 ? C.ink : C.muted}}>
						HEAVY DEBUGGING
					</span>
				</div>

				<div style={{position: 'relative', height: 52, margin: '0 21px'}}>
					<div
						style={{
							position: 'absolute',
							left: 0,
							right: 0,
							top: 20,
							height: 12,
							borderRadius: 999,
							background: '#E5E0D5',
						}}
					>
						<div
							style={{
								width: `${value * 100}%`,
								height: '100%',
								borderRadius: 999,
								background: `linear-gradient(90deg, ${C.clay}, ${C.clayDeep})`,
								boxShadow: '0 2px 12px rgba(217,119,87,0.4)',
							}}
						/>
					</div>
					{Array.from({length: 11}).map((_, i) => {
						const t = i / 10;
						const active = t <= value + 0.002;
						return (
							<div
								key={i}
								style={{
									position: 'absolute',
									left: `calc(${t * 100}% - 1px)`,
									top: 16,
									width: 2,
									height: 20,
									borderRadius: 2,
									background: active
										? 'rgba(250,249,245,0.85)'
										: 'rgba(20,20,19,0.14)',
								}}
							/>
						);
					})}
					<div
						style={{
							position: 'absolute',
							left: `calc(${value * 100}% - 21px)`,
							top: 5,
							width: 42,
							height: 42,
							borderRadius: '50%',
							background: C.white,
							border: `4px solid ${C.clay}`,
							boxSizing: 'border-box',
							boxShadow:
								'0 8px 20px rgba(20,20,19,0.20), 0 0 0 9px rgba(217,119,87,0.10)',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						<div
							style={{
								width: 10,
								height: 10,
								borderRadius: '50%',
								background: C.clayDeep,
							}}
						/>
					</div>
				</div>

				<div
					style={{
						display: 'flex',
						justifyContent: 'space-between',
						marginTop: 4,
						fontFamily: FONT.mono,
						fontWeight: 700,
						fontSize: 13,
						letterSpacing: '0.12em',
					}}
				>
					{['LOW', 'MEDIUM', 'HIGH'].map((stop, i) => (
						<span
							key={stop}
							style={{
								color:
									i === activeStop ? C.ink : 'rgba(107,103,95,0.55)',
							}}
						>
							{stop}
						</span>
					))}
				</div>
			</div>

			{/* Zone description */}
			<div
				style={{
					position: 'relative',
					marginTop: 24,
					height: 166,
					borderRadius: 22,
					background: 'rgba(20,20,19,0.04)',
					border: '1px solid rgba(20,20,19,0.07)',
					overflow: 'hidden',
				}}
			>
				{zones.map((zone) => (
					<div
						key={zone.label}
						style={{
							position: 'absolute',
							inset: 0,
							padding: '20px 22px',
							opacity: zone.op > 0.002 ? zone.op : 0,
						}}
					>
						<Kicker color={C.clayDeep} size={13}>
							{zone.label}
						</Kicker>
						<div
							style={{
								fontFamily: FONT.serif,
								fontSize: 42,
								lineHeight: 1.02,
								color: C.ink,
								marginTop: 5,
							}}
						>
							{zone.title}
						</div>
						<div
							style={{
								fontFamily: FONT.sans,
								fontWeight: 500,
								fontSize: 17,
								lineHeight: 1.35,
								color: C.muted,
								marginTop: 6,
								maxWidth: 400,
							}}
						>
							{zone.desc}
						</div>
					</div>
				))}

				<div
					style={{
						position: 'absolute',
						right: 16,
						bottom: 14,
						opacity: stabilize,
						transform: `translateY(${(1 - stabilize) * 8}px)`,
						display: 'flex',
						alignItems: 'center',
						gap: 6,
						padding: '6px 12px',
						borderRadius: 999,
						background: 'rgba(99,165,119,0.14)',
						border: '1px solid rgba(99,165,119,0.30)',
						fontFamily: FONT.mono,
						fontWeight: 700,
						fontSize: 13,
						letterSpacing: '0.03em',
						color: '#3F7A52',
					}}
				>
					✓ architecture stabilized
				</div>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Scene B — Core upgrade, 6.4–24.0 s (528 frames + 8 overlap)         */
/* ------------------------------------------------------------------ */

export const CoreScene: FC = () => {
	const local = useCurrentFrame();
	const enter = seg(local, 0, 8, 100, 0, Easing.out(Easing.cubic));
	const zoom = interpolate(local, [478, 536], [1, 1.035], {
		...CLAMP,
		easing: Easing.in(Easing.cubic),
	});
	const insightOp = seg(local, 4, 16) * (1 - seg(local, 228, 240));

	return (
		<AbsoluteFill
			style={{
				transform: `translateX(${enter}%) scale(${zoom})`,
				transformOrigin: '50% 42%',
				boxShadow: '-50px 0 90px rgba(0,0,0,0.35)',
			}}
		>
			<PaperStage>
				<div
					style={{
						position: 'absolute',
						left: 84,
						top: 56,
						display: 'flex',
						alignItems: 'center',
						gap: 12,
					}}
				>
					<ClaudeSpark size={18} />
					<Kicker color={C.muted} size={15}>
						CLAUDE 5.6 // CORE UPGRADE
					</Kicker>
				</div>
				<div style={{position: 'absolute', right: 84, top: 56}}>
					<Kicker color={C.muted} size={15}>
						CODING + EFFORT
					</Kicker>
				</div>
				<div
					style={{
						position: 'absolute',
						left: 84,
						right: 84,
						top: 100,
						height: 1,
						background: 'rgba(20,20,19,0.10)',
					}}
				/>

				<Terminal local={local} />

				{local < 244 ? (
					<div
						style={{
							position: 'absolute',
							left: RIGHT.left,
							top: RIGHT.top,
							width: RIGHT.width,
							height: RIGHT.height,
							opacity: insightOp,
							transform: `translateY(${seg(local, 4, 16, 18, 0)}px)`,
						}}
					>
						<InsightCard local={local} />
					</div>
				) : null}

				{local >= 222 ? (
					<div
						style={{
							position: 'absolute',
							left: RIGHT.left,
							top: RIGHT.top,
							width: RIGHT.width,
							height: RIGHT.height,
							opacity: seg(local, 228, 242),
							transform: `translateY(${seg(local, 228, 244, 18, 0)}px)`,
						}}
					>
						<EffortCard local={local} />
					</div>
				) : null}
			</PaperStage>
		</AbsoluteFill>
	);
};
