import type {CSSProperties, FC} from 'react';
import {useCurrentFrame} from 'remotion';
import {COLORS, withAlpha} from '../theme/tokens';

const PATTERN_PERIOD = 470;

export const SpeedLines: FC<{
	accent: string;
	opacity?: number;
	speed?: number;
	style?: CSSProperties;
}> = ({accent, opacity = 0.72, speed = 1, style}) => {
	const frame = useCurrentFrame();
	const shift = (frame * speed * 1.25) % PATTERN_PERIOD;

	return (
		<div
			style={{
				position: 'absolute',
				inset: '-22%',
				transform: `translateX(${-shift}px) rotate(-10deg)`,
				background: `repeating-linear-gradient(90deg, transparent 0 150px, ${withAlpha(accent, 0.13)} 150px 152px, transparent 152px 310px, ${withAlpha(COLORS.paper, 0.055)} 310px 312px, transparent 312px 470px)`,
				opacity,
				WebkitMaskImage:
					'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.9) 34%, rgba(0,0,0,0.35) 72%, transparent 100%)',
				maskImage:
					'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.9) 34%, rgba(0,0,0,0.35) 72%, transparent 100%)',
				...style,
			}}
		/>
	);
};
