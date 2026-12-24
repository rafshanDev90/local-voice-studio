import type {FC} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {CLAMP, COLORS, withAlpha} from '../theme/tokens';

const HALF_WINDOW = 7;

export const SceneTransition: FC<{
	boundaries: number[];
	accent: string;
}> = ({boundaries, accent}) => {
	const frame = useCurrentFrame();
	const boundary = boundaries.find(
		(candidate) =>
			frame >= candidate - HALF_WINDOW && frame <= candidate + HALF_WINDOW,
	);

	if (boundary === undefined) {
		return null;
	}

	const progress =
		(frame - (boundary - HALF_WINDOW)) / (HALF_WINDOW * 2);
	const travel = interpolate(progress, [0, 0.5, 1], [-145, 0, 145], CLAMP);
	const secondaryTravel = interpolate(
		progress,
		[0, 0.5, 1],
		[-165, -18, 128],
		CLAMP,
	);

	return (
		<AbsoluteFill
			style={{
				pointerEvents: 'none',
				overflow: 'hidden',
				zIndex: 30,
			}}
		>
			<div
				style={{
					position: 'absolute',
					top: '-22%',
					bottom: '-22%',
					left: '-10%',
					width: '120%',
					transform: `translateX(${secondaryTravel}%) skewX(-12deg)`,
					background: `linear-gradient(90deg, transparent 0%, ${withAlpha(COLORS.ink, 0.96)} 22%, ${withAlpha(accent, 0.92)} 60%, transparent 100%)`,
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: '-22%',
					bottom: '-22%',
					left: '-10%',
					width: '120%',
					transform: `translateX(${travel}%) skewX(-12deg)`,
					background: `linear-gradient(90deg, transparent 0%, ${withAlpha(COLORS.ink, 0.96)} 10%, ${withAlpha(accent, 0.95)} 46%, ${COLORS.orange} 62%, ${COLORS.ink} 92%, transparent 100%)`,
					boxShadow: `0 0 80px ${withAlpha(accent, 0.35)}`,
				}}
			/>
		</AbsoluteFill>
	);
};
