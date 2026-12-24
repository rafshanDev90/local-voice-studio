import type {CSSProperties, FC} from 'react';
import {COLORS, FONTS, withAlpha} from '../theme/tokens';

export const LowerThird: FC<{
	kicker?: string;
	title: string;
	subtitle?: string;
	accent: string;
	titleSize: number;
	subtitleSize?: number;
	kickerSize?: number;
	maxWidth?: number | string;
	subtitleMaxWidth?: number | string;
	style?: CSSProperties;
}> = ({
	kicker,
	title,
	subtitle,
	accent,
	titleSize,
	subtitleSize = 32,
	kickerSize = 22,
	maxWidth,
	subtitleMaxWidth,
	style,
}) => {
	return (
		<div
			style={{
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'flex-start',
				maxWidth,
				...style,
			}}
		>
			{kicker ? (
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: kickerSize * 0.72,
						fontFamily: FONTS.mono,
						fontSize: kickerSize,
						fontWeight: 700,
						letterSpacing: '0.13em',
						lineHeight: 1,
						color: accent,
					}}
				>
					<span
						style={{
							display: 'inline-block',
							width: kickerSize * 2.3,
							height: Math.max(4, kickerSize * 0.2),
							backgroundColor: accent,
							flexShrink: 0,
						}}
					/>
					<span>{kicker}</span>
				</div>
			) : null}

			<div
				style={{
					marginTop: kicker ? titleSize * 0.16 : 0,
					fontFamily: FONTS.display,
					fontWeight: 400,
					fontSize: titleSize,
					lineHeight: 0.88,
					letterSpacing: '-0.015em',
					textTransform: 'uppercase',
					color: COLORS.paper,
					whiteSpace: 'pre-line',
					textShadow: '0 10px 34px rgba(0, 0, 0, 0.36)',
				}}
			>
				{title}
			</div>

			{subtitle ? (
				<div
					style={{
						marginTop: subtitleSize * 0.56,
						fontFamily: FONTS.body,
						fontWeight: 700,
						fontSize: subtitleSize,
						lineHeight: 1.18,
						color: withAlpha(COLORS.paper, 0.82),
						maxWidth: subtitleMaxWidth ?? '94%',
						textShadow: '0 4px 18px rgba(0, 0, 0, 0.36)',
					}}
				>
					{subtitle}
				</div>
			) : null}
		</div>
	);
};
