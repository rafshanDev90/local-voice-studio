import type {FC} from 'react';
import {interpolate} from 'remotion';
import type {CaptionCue} from '../lib/schema';
import {getActiveCaption} from '../lib/timing';
import {CLAMP, COLORS, FONTS, withAlpha} from '../theme/tokens';

const normalizeWord = (value: string): string =>
	value.toLowerCase().replace(/[^a-z0-9]/g, '');

export const KineticCaptions: FC<{
	captions: CaptionCue[];
	frame: number;
	fps: number;
	accent: string;
	variant: 'landscape' | 'portrait';
}> = ({captions, frame, fps, accent, variant}) => {
	const time = frame / fps;
	const cue = getActiveCaption(captions, time);

	if (!cue) {
		return null;
	}

	const duration = Math.max(0.08, cue.end - cue.start);
	const cueProgress = Math.min(
		1,
		Math.max(0, (time - cue.start) / duration),
	);
	const words = cue.text.trim().split(/\s+/).filter(Boolean);
	const activeIndex = Math.min(
		words.length - 1,
		Math.floor(cueProgress * words.length),
	);
	const opacity = interpolate(
		time,
		[cue.start, cue.start + 0.07, cue.end - 0.06, cue.end],
		[0, 1, 1, 0],
		CLAMP,
	);
	const emphasis = cue.emphasis ? normalizeWord(cue.emphasis) : null;

	const isPortrait = variant === 'portrait';

	return (
		<div
			style={{
				position: 'absolute',
				display: 'flex',
				flexWrap: 'wrap',
				alignItems: 'baseline',
				columnGap: isPortrait ? 12 : 14,
				rowGap: isPortrait ? 4 : 2,
				fontFamily: FONTS.body,
				fontWeight: 900,
				fontSize: isPortrait ? 56 : 50,
				lineHeight: 1.02,
				letterSpacing: '0.005em',
				textTransform: 'uppercase',
				color: COLORS.paper,
				opacity,
				zIndex: 20,
				boxSizing: 'border-box',
				...(isPortrait
					? {
							left: 72,
							right: 128,
							top: 1094,
							justifyContent: 'center',
							textAlign: 'center' as const,
							padding: '22px 28px 24px',
							backgroundColor: 'rgba(8, 8, 10, 0.9)',
							borderTop: `5px solid ${accent}`,
							clipPath: 'polygon(0 0, 100% 0, 100% 100%, 1.5% 100%)',
							boxShadow: '0 20px 52px rgba(0, 0, 0, 0.32)',
						}
					: {
							left: 84,
							right: 112,
							bottom: 42,
							padding: '20px 38px 22px 32px',
							backgroundColor: 'rgba(8, 8, 10, 0.89)',
							borderLeft: `8px solid ${accent}`,
							clipPath: 'polygon(0 0, 100% 0, 99% 100%, 0 100%)',
							boxShadow: '0 20px 52px rgba(0, 0, 0, 0.34)',
						}),
			}}
		>
			{words.map((word, index) => {
				const wordStart = cue.start + (index / words.length) * duration;
				const revealed = interpolate(
					(time - wordStart) * fps,
					[0, 5],
					[0, 1],
					CLAMP,
				);
				const isActive = index === activeIndex;
				const isEmphasis =
					emphasis !== null && normalizeWord(word).includes(emphasis);
				const highlighted = isActive || isEmphasis;

				return (
					<span
						key={`${cue.start}-${index}-${word}`}
						style={{
							display: 'inline-block',
							opacity: 0.36 + revealed * 0.64,
							color: highlighted ? accent : COLORS.paper,
							transform: `translateY(${interpolate(revealed, [0, 1], [6, 0])}px) scale(${isActive ? 1.07 : 1})`,
							transformOrigin: '50% 80%',
							textShadow: isActive
								? `0 0 26px ${withAlpha(accent, 0.42)}`
								: '0 4px 12px rgba(0, 0, 0, 0.34)',
						}}
					>
						{word}
					</span>
				);
			})}
		</div>
	);
};
