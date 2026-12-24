import type {CSSProperties, FC} from 'react';
import {COLORS, withAlpha} from '../theme/tokens';

export const SpectrumBars: FC<{
	values: number[];
	accent: string;
	height?: number;
	gap?: number;
	style?: CSSProperties;
}> = ({values, accent, height = 150, gap = 5, style}) => {
	const samples = values.length > 0 ? values : [0];
	const lastIndex = Math.max(1, samples.length - 1);

	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'flex-end',
				gap,
				width: '100%',
				height,
				...style,
			}}
		>
			{samples.map((value, index) => {
				const frequencyRatio = index / lastIndex;
				// Speech energy is concentrated in low frequencies; lift the
				// upper bands and compress dynamics so the full 64-band spectrum
				// stays legible while remaining driven by real FFT magnitudes.
				const lifted = Math.min(
					1,
					Math.pow(Math.max(0, value), 0.44) * 0.95 * (1 + frequencyRatio * 2.1),
				);
				const barHeight = Math.max(3, lifted * (height - 3));
				const active = lifted > 0.035;

				return (
					<div
						key={index}
						style={{
							flex: 1,
							height: barHeight,
							minWidth: 2,
							borderRadius: '2px 2px 0 0',
							background: `linear-gradient(to top, ${withAlpha(accent, 0.5)} 0%, ${accent} 64%, ${index % 8 === 0 ? COLORS.paper : accent} 100%)`,
							opacity: active ? 1 : 0.22,
							boxShadow: active
								? `0 0 12px ${withAlpha(accent, 0.24)}`
								: undefined,
						}}
					/>
				);
			})}
		</div>
	);
};
