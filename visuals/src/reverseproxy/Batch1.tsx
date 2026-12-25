import type {CSSProperties, FC, ReactNode} from 'react';
import {Easing, AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, clamp01, FONT, mix, pop, seg} from './theme';
import {
	BlueprintBackground,
	BrowserIcon,
	DeviceGlyph,
	DrawLine,
	GaugeIcon,
	GlobeIcon,
	Kicker,
	MaskReveal,
	PulseIcon,
	ShieldIcon,
	TopChrome,
} from './ui';

/* ------------------------------------------------------------------ */
/* Shared geometry                                                     */
/* ------------------------------------------------------------------ */

const REQ_X = 466;
const RES_X = 554;

const PACKET_W = 62;
const PACKET_H = 32;

/* ------------------------------------------------------------------ */
/* Flow primitives                                                     */
/* ------------------------------------------------------------------ */

const FlowLine: FC<{
	x: number;
	y1: number;
	y2: number;
	color: string;
	progress: number;
	dashOn: number;
	frame: number;
}> = ({x, y1, y2, color, progress, dashOn, frame}) => {
	const up = y2 < y1;
	const arrowY = y2;
	const arrow = up
		? `M ${x - 8} ${arrowY + 11} L ${x} ${arrowY} L ${x + 8} ${arrowY + 11}`
		: `M ${x - 8} ${arrowY - 11} L ${x} ${arrowY} L ${x + 8} ${arrowY - 11}`;
	return (
		<g>
			<line
				x1={x}
				y1={y1}
				x2={x}
				y2={y2}
				stroke={color}
				strokeWidth={2.4}
				opacity={0.28}
				pathLength={1}
				strokeDasharray={1}
				strokeDashoffset={1 - clamp01(progress)}
				strokeLinecap="round"
			/>
			<line
				x1={x}
				y1={y1}
				x2={x}
				y2={y2}
				stroke={color}
				strokeWidth={3}
				strokeLinecap="round"
				strokeDasharray="7 17"
				strokeDashoffset={frame * (up ? -2.1 : 2.1)}
				opacity={clamp01(dashOn) * 0.8}
			/>
			<path
				d={arrow}
				fill="none"
				stroke={color}
				strokeWidth={3}
				strokeLinecap="round"
				strokeLinejoin="round"
				opacity={clamp01(progress) * 0.9}
			/>
		</g>
	);
};

const Packet: FC<{
	x: number;
	y: number;
	label: string;
	color: string;
	opacity: number;
	scale?: number;
}> = ({x, y, label, color, opacity, scale = 1}) => (
	<g
		transform={`translate(${x} ${y}) scale(${scale}) translate(${-PACKET_W / 2} ${-PACKET_H / 2})`}
		opacity={clamp01(opacity)}
		style={{filter: `drop-shadow(0 0 10px ${color})`}}
	>
		<rect
			width={PACKET_W}
			height={PACKET_H}
			rx={8}
			fill="#061422"
			stroke={color}
			strokeWidth={2.2}
		/>
		<circle cx={11} cy={PACKET_H / 2} r={3} fill={color} />
		<text
			x={34}
			y={PACKET_H / 2 + 1}
			textAnchor="middle"
			dominantBaseline="central"
			fontFamily={FONT.mono}
			fontWeight={700}
			fontSize={13}
			letterSpacing="0.02em"
			fill={color}
		>
			{label}
		</text>
	</g>
);

const makePackets = (
	t: number,
	startAt: number,
	cycle: number,
	topY: number,
	bottomY: number,
	proxyTop: number,
	proxyBottom: number,
) => {
	const requests: {y: number; opacity: number; scale: number}[] = [];
	const responses: {y: number; opacity: number; scale: number}[] = [];
	if (t < startAt) return {requests, responses};

	for (let i = 0; i < 2; i++) {
		const p =
			((((t - startAt + i * (cycle / 2)) % cycle) + cycle) % cycle) / cycle;

		// Request: client -> proxy -> web servers.
		let y: number;
		let opacity = 1;
		if (p < 0.36) {
			y = mix(bottomY, proxyBottom, p / 0.36);
		} else if (p < 0.52) {
			y = mix(proxyBottom, proxyTop, (p - 0.36) / 0.16);
		} else if (p < 0.78) {
			y = mix(proxyTop, topY, (p - 0.52) / 0.26);
		} else {
			y = topY;
			opacity = 1 - seg(p, 0.78, 0.9, 0, 1, Easing.in(Easing.quad));
		}
		if (p < 0.05) opacity *= p / 0.05;
		requests.push({
			y,
			opacity,
			scale: 0.72 + 0.28 * clamp01(p / 0.045),
		});

		// Response: web servers -> proxy -> client (delayed 22% of cycle).
		const p2 = (p + 0.22) % 1;
		let y2: number;
		let op2 = 1;
		if (p2 < 0.36) {
			y2 = mix(topY, proxyTop, p2 / 0.36);
		} else if (p2 < 0.52) {
			y2 = mix(proxyTop, proxyBottom, (p2 - 0.36) / 0.16);
		} else if (p2 < 0.78) {
			y2 = mix(proxyBottom, bottomY, (p2 - 0.52) / 0.26);
		} else {
			y2 = bottomY;
			op2 = 1 - seg(p2, 0.78, 0.9, 0, 1, Easing.in(Easing.quad));
		}
		if (p2 < 0.05) op2 *= p2 / 0.05;
		responses.push({
			y: y2,
			opacity: op2,
			scale: 0.72 + 0.28 * clamp01(p2 / 0.045),
		});
	}

	return {requests, responses};
};

const FlowPill: FC<{
	p: number;
	top: number;
	left?: number;
	text: string;
	color: string;
	frame: number;
}> = ({p, top, left = 592, text, color, frame}) => {
	const op = clamp01(p);
	if (op <= 0) return null;
	const blink = 0.55 + 0.45 * Math.cos(frame * 0.18);
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top,
				zIndex: 45,
				display: 'inline-flex',
				alignItems: 'center',
				gap: 10,
				padding: '11px 17px',
				borderRadius: 14,
				background: 'rgba(5,14,26,0.88)',
				border: `1px solid ${color}55`,
				boxShadow: `0 14px 34px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.05)`,
				opacity: op,
				transform: `translateX(${(1 - op) * 22}px) scale(${0.9 + op * 0.1})`,
				transformOrigin: 'left center',
				fontFamily: FONT.mono,
				fontWeight: 700,
				fontSize: 20,
				letterSpacing: '0.08em',
				color: 'rgba(243,248,255,0.88)',
				whiteSpace: 'nowrap',
			}}
		>
			<span
				style={{
					width: 8,
					height: 8,
					borderRadius: '50%',
					background: color,
					boxShadow: `0 0 12px ${color}`,
					opacity: 0.55 + 0.45 * blink,
				}}
			/>
			{text}
		</div>
	);
};

/* ------------------------------------------------------------------ */
/* Scene 1 — Reverse proxy definition, 0.0–6.5 s                       */
/* ------------------------------------------------------------------ */

const RackMini: FC<{color?: string; blink?: boolean}> = ({
	color = C.cyan,
	blink = false,
}) => (
	<svg width={44} height={44} viewBox="0 0 44 44" fill="none">
		{[5, 17, 29].map((y, i) => (
			<g key={y}>
				<rect
					x={4}
					y={y}
					width={36}
					height={10}
					rx={2.5}
					fill="rgba(56,225,255,0.10)"
					stroke="rgba(56,225,255,0.35)"
					strokeWidth={1.2}
				/>
				<circle
					cx={10}
					cy={y + 5}
					r={2}
					fill={blink && i === 1 ? C.green : color}
					opacity={0.9}
				/>
				<rect
					x={16}
					y={y + 4}
					width={18}
					height={2.2}
					rx={1.1}
					fill="rgba(56,225,255,0.45)"
				/>
			</g>
		))}
	</svg>
);

const SceneOne: FC<{f: number}> = ({f}) => {
	if (f >= 184) return null;

	const exit = seg(f, 170, 184, 0, 1, Easing.in(Easing.cubic));
	const kickerP = seg(f, 0, 15);
	const titleP1 = seg(f, 1, 23, 0, 1, Easing.out(Easing.cubic));
	const titleP2 = seg(f, 7, 30, 0, 1, Easing.out(Easing.cubic));
	const subP = seg(f, 22, 42);
	const clientEnter = pop(f, 10, {damping: 14, stiffness: 115});
	const proxyEnter = pop(f, 18, {damping: 14, stiffness: 115});
	const serverEnter = pop(f, 28, {damping: 15, stiffness: 120});
	const pathDraw = seg(f, 42, 74, 0, 1, Easing.out(Easing.cubic));
	const dashOn = seg(f, 58, 78);
	const pill1 = pop(f, 66, {damping: 14, stiffness: 155});
	const pill2 = pop(f, 76, {damping: 14, stiffness: 155});
	const shieldP = seg(f, 24, 54, 0, 1, Easing.out(Easing.cubic));
	const legendP = seg(f, 86, 108);

	const packets = makePackets(f, 54, 78, 820, 1410, 950, 1190);

	// Proxy pulse when a request passes through its body.
	let pulse = 0;
	if (f >= 54) {
		for (let i = 0; i < 2; i++) {
			const p = (((f - 54 + i * 39) % 78) + 78) % 78 / 78;
			if (p > 0.32 && p < 0.58) {
				pulse = Math.max(pulse, Math.sin(((p - 0.32) / 0.26) * Math.PI));
			}
		}
	}
	const scanX = ((f * 4.6) % 1100) - 140;

	return (
		<AbsoluteFill
			style={{
				transform: `translateY(${-exit * 240}px) scale(${1 - exit * 0.05})`,
				opacity: 1 - exit,
				zIndex: 10,
			}}
		>
			{/* Section kicker */}
			<div
				style={{
					position: 'absolute',
					left: 76,
					top: 204,
					opacity: kickerP,
					transform: `translateY(${(1 - kickerP) * 16}px)`,
				}}
			>
				<Kicker color={C.cyan}>01 — The Definition</Kicker>
			</div>

			{/* Big title */}
			<div style={{position: 'absolute', left: 74, top: 242, width: 932}}>
				<MaskReveal height={152} progress={titleP1}>
					<div
						style={{
							fontFamily: FONT.display,
							fontSize: 176,
							lineHeight: '152px',
							letterSpacing: '0.005em',
							color: C.white,
						}}
					>
						REVERSE
					</div>
				</MaskReveal>
				<MaskReveal height={160} progress={titleP2}>
					<div
						style={{
							fontFamily: FONT.display,
							fontSize: 184,
							lineHeight: '160px',
							letterSpacing: '0.005em',
							background: `linear-gradient(100deg, #F3F8FF 4%, #A7F2FF 52%, ${C.cyan} 96%)`,
							WebkitBackgroundClip: 'text',
							backgroundClip: 'text',
							WebkitTextFillColor: 'transparent',
							filter: 'drop-shadow(0 0 26px rgba(56,225,255,0.18))',
						}}
					>
						PROXY
					</div>
				</MaskReveal>
			</div>

			{/* Descriptor */}
			<div
				style={{
					position: 'absolute',
					left: 78,
					top: 572,
					display: 'flex',
					alignItems: 'center',
					gap: 16,
					opacity: subP,
					transform: `translateY(${(1 - subP) * 16}px)`,
				}}
			>
				<DrawLine progress={subP} color={C.cyan} width={3} style={{width: 46}} />
				<span
					style={{
						fontFamily: FONT.condensed,
						fontWeight: 700,
						fontSize: 45,
						letterSpacing: '0.06em',
						color: 'rgba(243,248,255,0.86)',
						lineHeight: 1,
					}}
				>
					THE SERVER IN FRONT
				</span>
			</div>

			{/* Flow paths behind the cards */}
			<svg
				width={1080}
				height={1920}
				viewBox="0 0 1080 1920"
				style={{position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none'}}
			>
				<FlowLine
					x={REQ_X}
					y1={1410}
					y2={1190}
					color={C.cyan}
					progress={pathDraw}
					dashOn={dashOn}
					frame={f}
				/>
				<FlowLine
					x={REQ_X}
					y1={950}
					y2={820}
					color={C.cyan}
					progress={pathDraw}
					dashOn={dashOn}
					frame={f}
				/>
				<FlowLine
					x={RES_X}
					y1={820}
					y2={950}
					color={C.green}
					progress={pathDraw}
					dashOn={dashOn}
					frame={f}
				/>
				<FlowLine
					x={RES_X}
					y1={1190}
					y2={1410}
					color={C.green}
					progress={pathDraw}
					dashOn={dashOn}
					frame={f}
				/>

				{packets.responses.map((p, i) => (
					<Packet
						key={`res-${i}`}
						x={RES_X}
						y={p.y}
						label="200"
						color={C.green}
						opacity={p.opacity}
						scale={p.scale}
					/>
				))}
				{packets.requests.map((p, i) => (
					<Packet
						key={`req-${i}`}
						x={REQ_X}
						y={p.y}
						label="GET"
						color={C.cyan}
						opacity={p.opacity}
						scale={p.scale}
					/>
				))}
			</svg>

			{/* Web servers node */}
			<div
				style={{
					position: 'absolute',
					left: 130,
					top: 650,
					width: 760,
					height: 170,
					borderRadius: 30,
					background:
						'linear-gradient(150deg, rgba(15,39,66,0.88), rgba(7,20,36,0.92))',
					border: '1px solid rgba(125,195,255,0.24)',
					boxShadow:
						'0 30px 70px rgba(0,0,0,0.36), inset 0 1px 0 rgba(255,255,255,0.06)',
					opacity: clamp01(serverEnter),
					transform: `perspective(1400px) translateY(${(1 - serverEnter) * -34}px) rotateX(${(1 - serverEnter) * -16}deg) scale(${0.93 + serverEnter * 0.07})`,
					zIndex: 20,
				}}
			>
				<div
					style={{
						position: 'absolute',
						left: 26,
						top: 18,
						display: 'flex',
						alignItems: 'center',
						gap: 10,
						fontFamily: FONT.mono,
						fontWeight: 700,
						fontSize: 19,
						letterSpacing: '0.15em',
						color: 'rgba(143,167,194,0.95)',
					}}
				>
					<span
						style={{
							width: 8,
							height: 8,
							borderRadius: '50%',
							background: C.blue,
							boxShadow: `0 0 10px ${C.blue}`,
						}}
					/>
					WEB SERVERS
				</div>
				<div
					style={{
						position: 'absolute',
						right: 26,
						top: 18,
						fontFamily: FONT.mono,
						fontWeight: 600,
						fontSize: 17,
						letterSpacing: '0.12em',
						color: 'rgba(93,118,146,0.9)',
					}}
				>
					BEHIND THE PROXY
				</div>

				{['WEB-01', 'WEB-02', 'WEB-03'].map((name, i) => {
					const blink = (Math.floor(f / 10) + i) % 3 === 0;
					return (
						<div
							key={name}
							style={{
								position: 'absolute',
								left: 64 + i * 218,
								top: 56,
								width: 196,
								height: 88,
								borderRadius: 15,
								background:
									'linear-gradient(180deg, rgba(18,45,73,0.94), rgba(9,24,42,0.94))',
								border: '1px solid rgba(56,225,255,0.2)',
								boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
								display: 'flex',
								alignItems: 'center',
								gap: 10,
								padding: '0 12px',
								boxSizing: 'border-box',
							}}
						>
							<RackMini blink={blink} />
							<div>
								<div
									style={{
										fontFamily: FONT.mono,
										fontWeight: 700,
										fontSize: 17,
										letterSpacing: '0.06em',
										color: 'rgba(243,248,255,0.86)',
									}}
								>
									{name}
								</div>
								<div
									style={{
										marginTop: 5,
										display: 'flex',
										alignItems: 'center',
										gap: 6,
										fontFamily: FONT.mono,
										fontWeight: 600,
										fontSize: 13,
										letterSpacing: '0.1em',
										color: blink ? C.green : 'rgba(101,240,192,0.55)',
									}}
								>
									<span
										style={{
											width: 6,
											height: 6,
											borderRadius: '50%',
											background: C.green,
											opacity: blink ? 1 : 0.5,
										}}
									/>
									ONLINE
								</div>
							</div>
						</div>
					);
				})}
			</div>

			{/* Reverse proxy node */}
			<div
				style={{
					position: 'absolute',
					left: 90,
					top: 950,
					width: 840,
					height: 240,
					borderRadius: 34,
					background:
						'linear-gradient(135deg, rgba(11,45,67,0.97) 0%, rgba(8,25,44,0.97) 56%, rgba(8,20,36,0.98) 100%)',
					border: `1.5px solid rgba(56,225,255,${0.4 + pulse * 0.45})`,
					boxShadow: `0 34px 80px rgba(0,0,0,0.46), 0 0 ${26 + pulse * 36}px rgba(56,225,255,${0.12 + pulse * 0.24}), inset 0 1px 0 rgba(255,255,255,0.09)`,
					opacity: clamp01(proxyEnter),
					transform: `perspective(1400px) translateY(${(1 - proxyEnter) * 46}px) rotateX(${(1 - proxyEnter) * 16}deg) scale(${0.92 + proxyEnter * 0.08})`,
					overflow: 'hidden',
					zIndex: 20,
					boxSizing: 'border-box',
				}}
			>
				{/* Moving scan sheen inside the card */}
				<div
					style={{
						position: 'absolute',
						top: -30,
						bottom: -30,
						left: scanX,
						width: 150,
						background:
							'linear-gradient(90deg, transparent, rgba(56,225,255,0.22), transparent)',
						transform: 'skewX(-16deg)',
						opacity: 0.35 + pulse * 0.65,
					}}
				/>
				{/* Corner ticks */}
				{[['left', 'top'], ['right', 'top'], ['left', 'bottom'], ['right', 'bottom']].map(
					([h, v], i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								[h]: 16,
								[v]: 16,
								width: 16,
								height: 16,
								borderTop: v === 'top' ? `2px solid ${C.cyan}` : undefined,
								borderBottom: v === 'bottom' ? `2px solid ${C.cyan}` : undefined,
								borderLeft: h === 'left' ? `2px solid ${C.cyan}` : undefined,
								borderRight: h === 'right' ? `2px solid ${C.cyan}` : undefined,
								opacity: 0.45,
							}}
						/>
					),
				)}

				<div
					style={{
						position: 'relative',
						height: '100%',
						display: 'flex',
						alignItems: 'center',
						gap: 30,
						padding: '0 42px',
						boxSizing: 'border-box',
					}}
				>
					<div
						style={{
							width: 132,
							height: 132,
							borderRadius: 32,
							flexShrink: 0,
							background: 'rgba(56,225,255,0.10)',
							border: '1px solid rgba(56,225,255,0.35)',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							boxShadow: `0 0 ${18 + pulse * 24}px rgba(56,225,255,${0.15 + pulse * 0.2})`,
						}}
					>
						<ShieldIcon p={shieldP} size={94} color={C.cyan} />
					</div>
					<div style={{flex: 1}}>
						<div
							style={{
								fontFamily: FONT.mono,
								fontWeight: 700,
								fontSize: 21,
								letterSpacing: '0.16em',
								color: C.cyan,
							}}
						>
							SITS IN FRONT
						</div>
						<div
							style={{
								marginTop: 6,
								fontFamily: FONT.condensed,
								fontWeight: 800,
								fontSize: 80,
								lineHeight: 0.95,
								letterSpacing: '0.01em',
								color: C.white,
							}}
						>
							REVERSE PROXY
						</div>
						<div
							style={{
								marginTop: 10,
								fontFamily: FONT.mono,
								fontWeight: 600,
								fontSize: 19,
								letterSpacing: '0.07em',
								color: 'rgba(143,167,194,0.92)',
							}}
						>
							CLIENT REQUESTS → WEB SERVERS
						</div>
					</div>
				</div>

				{/* Pulse ring */}
				{pulse > 0.02 ? (
					<div
						style={{
							position: 'absolute',
							inset: 0,
							borderRadius: 34,
							boxShadow: `inset 0 0 0 2px rgba(56,225,255,${pulse * 0.5}), inset 0 0 46px rgba(56,225,255,${pulse * 0.2})`,
							pointerEvents: 'none',
						}}
					/>
				) : null}
			</div>

			{/* Client / browser node */}
			<div
				style={{
					position: 'absolute',
					left: 180,
					top: 1410,
					width: 660,
					height: 170,
					borderRadius: 30,
					background:
						'linear-gradient(150deg, rgba(14,33,60,0.9), rgba(7,18,34,0.94))',
					border: '1px solid rgba(125,160,255,0.30)',
					boxShadow:
						'0 30px 70px rgba(0,0,0,0.36), inset 0 1px 0 rgba(255,255,255,0.06)',
					opacity: clamp01(clientEnter),
					transform: `perspective(1400px) translateY(${(1 - clientEnter) * 42}px) rotateX(${(1 - clientEnter) * -12}deg) scale(${0.93 + clientEnter * 0.07})`,
					zIndex: 20,
					display: 'flex',
					alignItems: 'center',
					gap: 26,
					padding: '0 32px',
					boxSizing: 'border-box',
				}}
			>
				<div
					style={{
						width: 106,
						height: 106,
						borderRadius: 26,
						flexShrink: 0,
						background: 'rgba(85,124,255,0.13)',
						border: '1px solid rgba(125,160,255,0.35)',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
				>
					<BrowserIcon size={74} color={C.blue} />
				</div>
				<div>
					<div
						style={{
							fontFamily: FONT.mono,
							fontWeight: 700,
							fontSize: 20,
							letterSpacing: '0.16em',
							color: 'rgba(143,167,194,0.9)',
						}}
					>
						CLIENT
					</div>
					<div
						style={{
							marginTop: 3,
							fontFamily: FONT.condensed,
							fontWeight: 800,
							fontSize: 62,
							lineHeight: 0.95,
							color: C.white,
						}}
					>
						WEB BROWSER
					</div>
					<div
						style={{
							marginTop: 8,
							fontFamily: FONT.mono,
							fontWeight: 600,
							fontSize: 18,
							letterSpacing: '0.1em',
							color: 'rgba(93,118,146,0.95)',
						}}
					>
						SENDS THE REQUEST
					</div>
				</div>
			</div>

			{/* Floating labels */}
			<FlowPill
				p={pill1}
				top={1278}
				text="CLIENT REQUESTS"
				color={C.cyan}
				frame={f}
			/>
			<FlowPill
				p={pill2}
				top={862}
				text="FORWARDED TO SERVERS"
				color={C.cyan}
				frame={f}
			/>

			{/* Tiny legend */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: 1622,
					display: 'flex',
					justifyContent: 'center',
					gap: 34,
					opacity: legendP,
					fontFamily: FONT.mono,
					fontWeight: 700,
					fontSize: 18,
					letterSpacing: '0.14em',
					color: 'rgba(143,167,194,0.78)',
					zIndex: 40,
				}}
			>
				<span style={{display: 'inline-flex', alignItems: 'center', gap: 10}}>
					<span
						style={{
							width: 22,
							height: 12,
							borderRadius: 4,
							background: 'rgba(56,225,255,0.2)',
							border: `2px solid ${C.cyan}`,
						}}
					/>
					REQUEST
				</span>
				<span style={{display: 'inline-flex', alignItems: 'center', gap: 10}}>
					<span
						style={{
							width: 22,
							height: 12,
							borderRadius: 4,
							background: 'rgba(101,240,192,0.2)',
							border: `2px solid ${C.green}`,
						}}
					/>
					RESPONSE
				</span>
			</div>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Scene 2 — Benefits, 6.1–11.5 s                                      */
/* ------------------------------------------------------------------ */

type Benefit = {
	num: string;
	title: string;
	tag: string;
	color: string;
	rgb: string;
	start: number;
	icon: FC<{p?: number; size?: number; color?: string}>;
};

const BENEFITS: Benefit[] = [
	{
		num: '01',
		title: 'SECURITY',
		tag: 'FILTER + PROTECT',
		color: C.cyan,
		rgb: '56,225,255',
		start: 202,
		icon: ShieldIcon,
	},
	{
		num: '02',
		title: 'PERFORMANCE',
		tag: 'CACHE + COMPRESS',
		color: C.amber,
		rgb: '255,184,77',
		start: 232,
		icon: GaugeIcon,
	},
	{
		num: '03',
		title: 'RELIABILITY',
		tag: 'BALANCE + FAILOVER',
		color: C.green,
		rgb: '101,240,192',
		start: 262,
		icon: PulseIcon,
	},
];

const ArrowBadge: FC<{color: string; opacity?: number}> = ({
	color,
	opacity = 1,
}) => (
	<div
		style={{
			width: 50,
			height: 50,
			borderRadius: '50%',
			border: `1.5px solid ${color}55`,
			background: 'rgba(255,255,255,0.02)',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			opacity,
			flexShrink: 0,
		}}
	>
		<svg width={20} height={20} viewBox="0 0 24 24" fill="none">
			<path
				d="M7 17 L17 7 M9 7 H17 V15"
				stroke={color}
				strokeWidth={2.4}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</div>
);

const BenefitRow: FC<{item: Benefit; f: number}> = ({item, f}) => {
	const p = pop(f, item.start, {damping: 14, stiffness: 115});
	const op = clamp01(p);
	const Icon = item.icon;
	const iconP = seg(f, item.start + 8, item.start + 42, 0, 1, Easing.out(Easing.cubic));
	const sweep = seg(f, item.start + 8, item.start + 38, 0, 1, Easing.inOut(Easing.quad));
	const breathe = 0.5 + 0.5 * Math.sin((f - item.start) * 0.11);

	return (
		<div
			style={{
				position: 'absolute',
				left: 76,
				top: 536 + BENEFITS.indexOf(item) * 310,
				width: 928,
				height: 280,
				borderRadius: 34,
				overflow: 'hidden',
				background: `linear-gradient(102deg, rgba(${item.rgb},0.16) 0%, rgba(13,30,52,0.90) 34%, rgba(8,19,34,0.94) 100%)`,
				border: `1.2px solid rgba(${item.rgb},${0.30 + breathe * 0.12})`,
				boxShadow: `0 30px 70px rgba(0,0,0,0.38), 0 0 ${24 + breathe * 16}px rgba(${item.rgb},0.10), inset 0 1px 0 rgba(255,255,255,0.06)`,
				opacity: op,
				transform: `perspective(1400px) translateX(${(1 - op) * 150}px) translateY(${(1 - op) * 20}px) rotateY(${(1 - op) * -8}deg) scale(${0.93 + op * 0.07})`,
				transformOrigin: '50% 50%',
				display: 'flex',
				alignItems: 'center',
				gap: 22,
				padding: '0 30px',
				boxSizing: 'border-box',
			}}
		>
			{/* Light sweep on entry */}
			{sweep > 0 && sweep < 1 ? (
				<div
					style={{
						position: 'absolute',
						top: -40,
						bottom: -40,
						left: -320 + sweep * 1600,
						width: 260,
						background:
							'linear-gradient(90deg, transparent, rgba(255,255,255,0.13), transparent)',
						transform: 'skewX(-18deg)',
						pointerEvents: 'none',
					}}
				/>
			) : null}

			{/* Index numeral */}
			<div
				style={{
					width: 130,
					flexShrink: 0,
					fontFamily: FONT.display,
					fontSize: 136,
					lineHeight: '136px',
					color: item.color,
					textShadow: `0 0 28px rgba(${item.rgb},0.5)`,
					letterSpacing: '0.01em',
				}}
			>
				{item.num}
			</div>

			{/* Icon tile */}
			<div
				style={{
					width: 132,
					height: 132,
					borderRadius: 30,
					flexShrink: 0,
					background: `rgba(${item.rgb},0.09)`,
					border: `1px solid rgba(${item.rgb},0.38)`,
					boxShadow: `inset 0 0 30px rgba(${item.rgb},0.10), 0 0 24px rgba(${item.rgb},0.10)`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
				}}
			>
				<Icon p={iconP} size={88} color={item.color} />
			</div>

			{/* Copy */}
			<div style={{flex: 1, minWidth: 0}}>
				<div
					style={{
						fontFamily: FONT.condensed,
						fontWeight: 800,
						fontSize: 86,
						lineHeight: 0.9,
						letterSpacing: '0.01em',
						color: C.white,
						whiteSpace: 'nowrap',
					}}
				>
					{item.title}
				</div>
				<div
					style={{
						marginTop: 14,
						fontFamily: FONT.mono,
						fontWeight: 700,
						fontSize: 20,
						letterSpacing: '0.14em',
						color: item.color,
						opacity: 0.9,
						whiteSpace: 'nowrap',
					}}
				>
					{item.tag}
				</div>
			</div>

			<ArrowBadge color={item.color} opacity={0.75} />
		</div>
	);
};

const SceneTwo: FC<{f: number}> = ({f}) => {
	if (f < 184 || f >= 330) return null;
	const enter = seg(f, 184, 208, 0, 1, Easing.out(Easing.cubic));
	const exit = seg(f, 314, 330, 0, 1, Easing.in(Easing.cubic));
	const kickerP = seg(f, 188, 204);
	const titleP = seg(f, 192, 218, 0, 1, Easing.out(Easing.cubic));
	const subP = seg(f, 210, 228);

	return (
		<AbsoluteFill
			style={{
				opacity: 1 - exit,
				transform: `translateY(${(1 - enter) * 260 - exit * 230}px) scale(${1 - exit * 0.04})`,
				zIndex: 20,
			}}
		>
			<div
				style={{
					position: 'absolute',
					left: 76,
					top: 204,
					opacity: kickerP,
					transform: `translateY(${(1 - kickerP) * 14}px)`,
				}}
			>
				<Kicker color={C.amber}>02 — The Benefits</Kicker>
			</div>

			<div style={{position: 'absolute', left: 74, top: 246, width: 932}}>
				<MaskReveal height={170} progress={titleP}>
					<div
						style={{
							fontFamily: FONT.display,
							fontSize: 188,
							lineHeight: '170px',
							letterSpacing: '0.005em',
							color: C.white,
						}}
					>
						<span
							style={{
								color: C.cyan,
								textShadow: '0 0 38px rgba(56,225,255,0.35)',
							}}
						>
							3
						</span>{' '}
						REASONS
					</div>
				</MaskReveal>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 78,
					top: 440,
					display: 'flex',
					alignItems: 'center',
					gap: 16,
					opacity: subP,
					transform: `translateY(${(1 - subP) * 14}px)`,
				}}
			>
				<DrawLine progress={subP} color={C.amber} width={3} style={{width: 40}} />
				<span
					style={{
						fontFamily: FONT.mono,
						fontWeight: 700,
						fontSize: 22,
						letterSpacing: '0.18em',
						color: 'rgba(143,167,194,0.92)',
					}}
				>
					WHY PUT ONE IN FRONT?
				</span>
			</div>

			{BENEFITS.map((item) => (
				<BenefitRow key={item.num} item={item} f={f} />
			))}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Scene 3 — Bridge to Proxy 101, 11.0–15.0 s                          */
/* ------------------------------------------------------------------ */

const NodeCard: FC<{
	top: number;
	left: number;
	width: number;
	height: number;
	enter: number;
	accent: string;
	children: ReactNode;
	style?: CSSProperties;
}> = ({top, left, width, height, enter, accent, children, style}) => (
	<div
		style={{
			position: 'absolute',
			left,
			top,
			width,
			height,
			borderRadius: 30,
			background:
				'linear-gradient(150deg, rgba(15,37,64,0.90), rgba(7,19,35,0.94))',
			border: `1px solid ${accent}44`,
			boxShadow:
				'0 30px 70px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.06)',
			opacity: clamp01(enter),
			transform: `perspective(1400px) translateY(${(1 - enter) * 42}px) scale(${0.93 + enter * 0.07})`,
			zIndex: 20,
			display: 'flex',
			alignItems: 'center',
			gap: 24,
			padding: '0 30px',
			boxSizing: 'border-box',
			...style,
		}}
	>
		{children}
	</div>
);

const SceneThree: FC<{f: number}> = ({f}) => {
	if (f < 330) return null;

	const enter = seg(f, 330, 358, 0, 1, Easing.out(Easing.cubic));
	const kickerP = seg(f, 332, 350);
	const line1P = seg(f, 334, 358, 0, 1, Easing.out(Easing.cubic));
	const line2P = seg(f, 342, 368, 0, 1, Easing.out(Easing.cubic));
	const internetEnter = pop(f, 362, {damping: 15, stiffness: 120});
	const clientsEnter = pop(f, 366, {damping: 15, stiffness: 120});
	const proxyEnter = pop(f, 370, {damping: 14, stiffness: 115});
	const pathDraw = seg(f, 382, 414, 0, 1, Easing.out(Easing.cubic));
	const dashOn = seg(f, 400, 418);
	const pill1 = pop(f, 402, {damping: 14, stiffness: 155});
	const pill2 = pop(f, 412, {damping: 14, stiffness: 155});
	const nextTag = seg(f, 416, 436);
	const drift = seg(f, 330, 450, 0, 1, Easing.linear);

	// Slight continuous push for the closing hold.
	const cameraScale = 1 + drift * 0.012;

	const packets = makePackets(f, 398, 72, 890, 1366, 1000, 1248);

	// Pulse the forward proxy card when a packet passes.
	let pulse = 0;
	if (f >= 398) {
		for (let i = 0; i < 2; i++) {
			const p = (((f - 398 + i * 36) % 72) + 72) % 72 / 72;
			if (p > 0.32 && p < 0.58) {
				pulse = Math.max(pulse, Math.sin(((p - 0.32) / 0.26) * Math.PI));
			}
		}
	}

	return (
		<AbsoluteFill
			style={{
				zIndex: 30,
				transform: `scale(${cameraScale})`,
				transformOrigin: '50% 46%',
			}}
		>
			{/* Entrance slide handled per group to keep camera push stable */}
			<AbsoluteFill
				style={{
					transform: `translateY(${(1 - enter) * 250}px)`,
				}}
			>
				<div
					style={{
						position: 'absolute',
						left: 76,
						top: 204,
						opacity: kickerP,
						transform: `translateY(${(1 - kickerP) * 14}px)`,
					}}
				>
					<Kicker color={C.amber}>UP NEXT — Proxy 101</Kicker>
				</div>

				<div style={{position: 'absolute', left: 74, top: 244, width: 932}}>
					<MaskReveal height={126} progress={line1P}>
						<div
							style={{
								fontFamily: FONT.display,
								fontSize: 142,
								lineHeight: '126px',
								letterSpacing: '0.01em',
								color: C.white,
							}}
						>
							WHAT IS A
						</div>
					</MaskReveal>
					<MaskReveal height={228} progress={line2P}>
						<div
							style={{
								fontFamily: FONT.display,
								fontSize: 250,
								lineHeight: '222px',
								letterSpacing: '0.01em',
								display: 'flex',
								alignItems: 'baseline',
							}}
						>
							<span
								style={{
									background: `linear-gradient(100deg, #F3F8FF 0%, #A7F2FF 44%, ${C.cyan} 80%, ${C.blue} 100%)`,
									WebkitBackgroundClip: 'text',
									backgroundClip: 'text',
									WebkitTextFillColor: 'transparent',
									filter: 'drop-shadow(0 0 30px rgba(56,225,255,0.22))',
								}}
							>
								PROXY
							</span>
							<span
								style={{
									color: C.amber,
									textShadow: '0 0 34px rgba(255,184,77,0.38)',
								}}
							>
								?
							</span>
						</div>
					</MaskReveal>
				</div>

				{/* Flow lines behind the bridge diagram */}
				<svg
					width={1080}
					height={1920}
					viewBox="0 0 1080 1920"
					style={{
						position: 'absolute',
						inset: 0,
						zIndex: 5,
						pointerEvents: 'none',
					}}
				>
					<FlowLine
						x={REQ_X}
						y1={1366}
						y2={1248}
						color={C.amber}
						progress={pathDraw}
						dashOn={dashOn}
						frame={f}
					/>
					<FlowLine
						x={REQ_X}
						y1={1000}
						y2={890}
						color={C.amber}
						progress={pathDraw}
						dashOn={dashOn}
						frame={f}
					/>
					<FlowLine
						x={RES_X}
						y1={890}
						y2={1000}
						color={C.green}
						progress={pathDraw}
						dashOn={dashOn}
						frame={f}
					/>
					<FlowLine
						x={RES_X}
						y1={1248}
						y2={1366}
						color={C.green}
						progress={pathDraw}
						dashOn={dashOn}
						frame={f}
					/>
					{packets.responses.map((p, i) => (
						<Packet
							key={`b-res-${i}`}
							x={RES_X}
							y={p.y}
							label="200"
							color={C.green}
							opacity={p.opacity}
							scale={p.scale}
						/>
					))}
					{packets.requests.map((p, i) => (
						<Packet
							key={`b-req-${i}`}
							x={REQ_X}
							y={p.y}
							label="GET"
							color={C.amber}
							opacity={p.opacity}
							scale={p.scale}
						/>
					))}
				</svg>

				{/* Internet / web servers */}
				<NodeCard
					top={742}
					left={200}
					width={620}
					height={148}
					enter={internetEnter}
					accent={C.blue}
				>
					<div
						style={{
							width: 86,
							height: 86,
							borderRadius: 22,
							flexShrink: 0,
							background: 'rgba(85,124,255,0.13)',
							border: '1px solid rgba(125,160,255,0.34)',
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						<GlobeIcon size={58} color={C.blue} />
					</div>
					<div>
						<div
							style={{
								fontFamily: FONT.mono,
								fontWeight: 700,
								fontSize: 19,
								letterSpacing: '0.15em',
								color: 'rgba(143,167,194,0.9)',
							}}
						>
							DESTINATION
						</div>
						<div
							style={{
								marginTop: 2,
								fontFamily: FONT.condensed,
								fontWeight: 800,
								fontSize: 56,
								lineHeight: 0.95,
								color: C.white,
							}}
						>
							WEB SERVERS
						</div>
						<div
							style={{
								marginTop: 6,
								fontFamily: FONT.mono,
								fontWeight: 600,
								fontSize: 17,
								letterSpacing: '0.09em',
								color: 'rgba(93,118,146,0.95)',
							}}
						>
							ON THE INTERNET
						</div>
					</div>
				</NodeCard>

				{/* Forward proxy teaser card */}
				<div
					style={{
						position: 'absolute',
						left: 110,
						top: 1000,
						width: 800,
						height: 248,
						borderRadius: 34,
						opacity: clamp01(proxyEnter),
						transform: `perspective(1400px) translateY(${(1 - proxyEnter) * 46}px) scale(${0.92 + proxyEnter * 0.08})`,
						zIndex: 22,
					}}
				>
					<svg
						width={800}
						height={248}
						viewBox="0 0 800 248"
						style={{position: 'absolute', inset: 0}}
					>
						<rect
							x={1.5}
							y={1.5}
							width={797}
							height={245}
							rx={32.5}
							fill="rgba(255,184,77,0.045)"
							stroke={C.amber}
							strokeWidth={2.2}
							strokeDasharray="15 12"
							strokeDashoffset={-f * 1.3}
							opacity={0.58}
						/>
					</svg>
					<div
						style={{
							position: 'absolute',
							inset: 0,
							borderRadius: 34,
							boxShadow: `0 34px 80px rgba(0,0,0,0.44), 0 0 ${24 + pulse * 34}px rgba(255,184,77,${0.10 + pulse * 0.18}), inset 0 1px 0 rgba(255,255,255,0.06)`,
						}}
					/>
					<div
						style={{
							position: 'relative',
							height: '100%',
							display: 'flex',
							alignItems: 'center',
							gap: 26,
							padding: '0 32px',
							boxSizing: 'border-box',
						}}
					>
						<div
							style={{
								width: 140,
								height: 140,
								borderRadius: 32,
								flexShrink: 0,
								background: 'rgba(255,184,77,0.09)',
								border: '1px solid rgba(255,184,77,0.35)',
								boxShadow: 'inset 0 0 34px rgba(255,184,77,0.10)',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							<span
								style={{
									fontFamily: FONT.display,
									fontSize: 122,
									lineHeight: 1,
									color: C.amber,
									textShadow: '0 0 28px rgba(255,184,77,0.35)',
									transform: 'translateY(-2px)',
								}}
							>
								?
							</span>
						</div>
						<div style={{flex: 1}}>
							<div
								style={{
									display: 'flex',
									alignItems: 'center',
									gap: 12,
									fontFamily: FONT.mono,
									fontWeight: 700,
									fontSize: 20,
									letterSpacing: '0.15em',
									color: C.amber,
								}}
							>
								THE MIDDLEMAN
								<span
									style={{
										padding: '5px 10px',
										borderRadius: 999,
										background: 'rgba(255,184,77,0.14)',
										border: '1px solid rgba(255,184,77,0.34)',
										fontSize: 14,
										letterSpacing: '0.12em',
									}}
								>
									NEXT UP
								</span>
							</div>
							<div
								style={{
									marginTop: 9,
									fontFamily: FONT.condensed,
									fontWeight: 800,
									fontSize: 78,
									lineHeight: 0.95,
									color: C.white,
								}}
							>
								FORWARD PROXY
							</div>
							<div
								style={{
									marginTop: 10,
									fontFamily: FONT.mono,
									fontWeight: 600,
									fontSize: 19,
									letterSpacing: '0.08em',
									color: 'rgba(143,167,194,0.92)',
								}}
							>
								ALSO CALLED A PROXY SERVER
							</div>
						</div>
					</div>
				</div>

				{/* Client machines */}
				<NodeCard
					top={1366}
					left={170}
					width={680}
					height={172}
					enter={clientsEnter}
					accent={C.cyan}
				>
					<div style={{display: 'flex', gap: 8, flexShrink: 0}}>
						{(['laptop', 'phone', 'tablet'] as const).map((kind) => (
							<div
								key={kind}
								style={{
									width: 62,
									height: 62,
									borderRadius: 16,
									background: 'rgba(56,225,255,0.08)',
									border: '1px solid rgba(56,225,255,0.22)',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
								}}
							>
								<DeviceGlyph kind={kind} color={C.cyan} />
							</div>
						))}
					</div>
					<div>
						<div
							style={{
								fontFamily: FONT.mono,
								fontWeight: 700,
								fontSize: 19,
								letterSpacing: '0.15em',
								color: 'rgba(143,167,194,0.9)',
							}}
						>
							A GROUP OF USERS
						</div>
						<div
							style={{
								marginTop: 2,
								fontFamily: FONT.condensed,
								fontWeight: 800,
								fontSize: 56,
								lineHeight: 0.95,
								color: C.white,
							}}
						>
							CLIENT MACHINES
						</div>
						<div
							style={{
								marginTop: 6,
								fontFamily: FONT.mono,
								fontWeight: 600,
								fontSize: 17,
								letterSpacing: '0.09em',
								color: 'rgba(93,118,146,0.95)',
							}}
						>
							HOME · OFFICE · MOBILE
						</div>
					</div>
				</NodeCard>

				{/* Labels */}
				<FlowPill
					p={pill1}
					top={1285}
					text="INTERCEPTS REQUESTS"
					color={C.amber}
					frame={f}
				/>
				<FlowPill
					p={pill2}
					top={924}
					text="ON BEHALF OF CLIENTS"
					color={C.amber}
					frame={f}
				/>

				{/* Closing next-topic tag */}
				<div
					style={{
						position: 'absolute',
						left: 0,
						right: 0,
						top: 1608,
						display: 'flex',
						justifyContent: 'center',
						alignItems: 'center',
						gap: 12,
						opacity: nextTag,
						transform: `translateY(${(1 - nextTag) * 14}px)`,
						fontFamily: FONT.mono,
						fontWeight: 700,
						fontSize: 20,
						letterSpacing: '0.16em',
						color: 'rgba(143,167,194,0.82)',
						zIndex: 40,
					}}
				>
					NEXT BATCH
					<span style={{color: C.amber}}>→</span>
					HOW A FORWARD PROXY WORKS
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* Composition root                                                    */
/* ------------------------------------------------------------------ */

export const ReverseProxyBatch1: FC = () => {
	const f = useCurrentFrame();

	return (
		<AbsoluteFill
			style={{
				backgroundColor: C.bg,
				overflow: 'hidden',
			}}
		>
			<BlueprintBackground frame={f} />
			{f < 184 ? <SceneOne f={f} /> : null}
			{f >= 184 && f < 330 ? <SceneTwo f={f} /> : null}
			{f >= 330 ? <SceneThree f={f} /> : null}
			<TopChrome frame={f} />
		</AbsoluteFill>
	);
};
