import type {FC} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, withAlpha} from '../theme/tokens';
import {SpeedLines} from './SpeedLines';

export const MangaBackdrop: FC<{
	accent: string;
	orientation: 'landscape' | 'portrait';
	watermark?: string;
}> = ({accent, orientation, watermark = '烏野'}) => {
	const frame = useCurrentFrame();
	const isLandscape = orientation === 'landscape';
	const beamX = Math.sin(frame / 46) * 20;

	return (
		<AbsoluteFill style={{backgroundColor: COLORS.ink, overflow: 'hidden'}}>
			<AbsoluteFill
				style={{
					background: isLandscape
						? `radial-gradient(circle at 74% 42%, ${withAlpha(accent, 0.2)}, transparent 48%), linear-gradient(135deg, #0c0c10 0%, #08080a 56%, #0b0908 100%)`
						: `radial-gradient(circle at 64% 30%, ${withAlpha(accent, 0.22)}, transparent 42%), linear-gradient(170deg, #0c0c10 0%, #08080a 52%, #0c0908 100%)`,
				}}
			/>

			{/* Halftone dots */}
			<AbsoluteFill
				style={{
					backgroundImage:
						'radial-gradient(rgba(255, 255, 255, 0.34) 1.4px, transparent 1.75px)',
					backgroundSize: isLandscape ? '19px 19px' : '17px 17px',
					opacity: 0.09,
					WebkitMaskImage:
						'linear-gradient(118deg, rgba(0,0,0,0.96), rgba(0,0,0,0.16) 64%)',
					maskImage:
						'linear-gradient(118deg, rgba(0,0,0,0.96), rgba(0,0,0,0.16) 64%)',
				}}
			/>

			<SpeedLines
				accent={accent}
				opacity={isLandscape ? 0.72 : 0.58}
				speed={0.9}
			/>

			{/* Slow diagonal color beam */}
			<div
				style={{
					position: 'absolute',
					top: '-12%',
					right: isLandscape ? '-8%' : '-24%',
					width: isLandscape ? '39%' : '72%',
					height: '124%',
					transform: `translateX(${beamX}px) skewX(-11deg)`,
					background: `linear-gradient(180deg, ${withAlpha(accent, 0.13)} 0%, ${withAlpha(accent, 0.03)} 58%, transparent 100%)`,
					borderLeft: `1px solid ${withAlpha(accent, 0.22)}`,
				}}
			/>

			{/* Karasuno watermark */}
			<div
				lang="ja"
				aria-hidden="true"
				style={{
					position: 'absolute',
					fontFamily: FONTS.jp,
					fontWeight: 900,
					lineHeight: 0.8,
					letterSpacing: '-0.08em',
					color: 'rgba(255, 255, 255, 0.032)',
					whiteSpace: 'nowrap',
					...(isLandscape
						? {right: -46, top: 160, fontSize: 520}
						: {left: -58, top: 1120, fontSize: 560}),
				}}
			>
				{watermark}
			</div>

			{/* Vignette + floor fade */}
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(180deg, transparent 58%, rgba(8, 8, 10, 0.72) 100%)',
					boxShadow: 'inset 0 0 240px rgba(0, 0, 0, 0.62)',
				}}
			/>
		</AbsoluteFill>
	);
};
