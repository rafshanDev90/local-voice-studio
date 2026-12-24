import type {CSSProperties, FC} from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {CLAMP, COLORS, FONTS, withAlpha} from '../theme/tokens';

export type ScoreboardRow = {
	label: string;
	value: string | number;
	progress?: number;
	accent?: boolean;
	mono?: boolean;
};

export const ScoreboardPanel: FC<{
	title: string;
	rows: ScoreboardRow[];
	accent: string;
	compact?: boolean;
	style?: CSSProperties;
}> = ({title, rows, accent, compact = false, style}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({
		frame,
		fps,
		config: {damping: 18, stiffness: 150, mass: 0.7},
	});
	const rowStagger = compact ? 2.5 : 3.5;

	return (
		<div
			style={{
				backgroundColor: 'rgba(13, 13, 17, 0.91)',
				border: `1px solid ${withAlpha(COLORS.paper, 0.15)}`,
				borderLeft: `5px solid ${accent}`,
				padding: compact ? '15px 18px 12px' : '19px 24px 16px',
				boxShadow: '14px 14px 0 rgba(0, 0, 0, 0.27)',
				opacity: enter,
				transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
				...style,
			}}
		>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: compact ? 8 : 10,
					marginBottom: compact ? 7 : 9,
					fontFamily: FONTS.mono,
					fontSize: compact ? 15 : 18,
					fontWeight: 700,
					letterSpacing: '0.13em',
					color: withAlpha(COLORS.paper, 0.66),
				}}
			>
				<span
					style={{
						width: compact ? 8 : 10,
						height: compact ? 8 : 10,
						borderRadius: '50%',
						backgroundColor: accent,
						boxShadow: `0 0 14px ${withAlpha(accent, 0.7)}`,
						flexShrink: 0,
					}}
				/>
				<span>{title}</span>
			</div>

			{rows.map((row, index) => {
				const reveal = interpolate(
					frame,
					[index * rowStagger, index * rowStagger + 10],
					[0, 1],
					CLAMP,
				);
				const progressValue =
					row.progress === undefined
						? undefined
						: Math.max(0, Math.min(100, row.progress));

				return (
					<div
						key={`${row.label}-${index}`}
						style={{
							display: 'grid',
							gridTemplateColumns: 'minmax(0, 1fr) auto',
							columnGap: compact ? 12 : 20,
							alignItems: 'center',
							padding: compact ? '6px 0' : '8px 0',
							borderTop: `1px solid ${withAlpha(COLORS.paper, 0.11)}`,
							opacity: reveal,
							transform: `translateX(${interpolate(reveal, [0, 1], [-14, 0])}px)`,
						}}
					>
						<div style={{minWidth: 0}}>
							<div
								style={{
									fontFamily: FONTS.mono,
									fontSize: compact ? 13 : 15,
									fontWeight: 600,
									letterSpacing: '0.09em',
									color: withAlpha(COLORS.paper, 0.64),
									whiteSpace: 'nowrap',
								}}
							>
								{row.label}
							</div>
							{progressValue === undefined ? null : (
								<div
									style={{
										height: compact ? 5 : 6,
										marginTop: compact ? 4 : 5,
										backgroundColor: withAlpha(COLORS.paper, 0.12),
										overflow: 'hidden',
									}}
								>
									<div
										style={{
											width: `${progressValue * reveal}%`,
											height: '100%',
											background: `linear-gradient(90deg, ${withAlpha(accent, 0.72)}, ${accent})`,
										}}
									/>
								</div>
							)}
						</div>
						<strong
							style={{
								fontFamily: row.mono ? FONTS.mono : FONTS.body,
								fontSize: compact ? 22 : 28,
								fontWeight: row.mono ? 700 : 900,
								letterSpacing: row.mono ? '0.01em' : '0.02em',
								lineHeight: 1,
								textTransform: 'uppercase',
								textAlign: 'right',
								whiteSpace: 'nowrap',
								color: row.accent ? accent : COLORS.paper,
							}}
						>
							{row.value}
						</strong>
					</div>
				);
			})}
		</div>
	);
};
