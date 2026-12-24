import {Audio} from '@remotion/media';
import type {FC} from 'react';
import {
	AbsoluteFill,
	interpolate,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';

const CLAMP = {
	extrapolateLeft: 'clamp',
	extrapolateRight: 'clamp',
} as const;

const MONO = "'DejaVu Sans Mono', ui-monospace, monospace";
const DISPLAY = "'DejaVu Sans', 'Liberation Sans', sans-serif";

const BAR_COUNT = 44;

export const Phase0Probe: FC = () => {
	const frame = useCurrentFrame();
	const {fps, width, durationInFrames} = useVideoConfig();

	const enter = spring({
		frame,
		fps,
		config: {damping: 16, stiffness: 130, mass: 0.75},
	});

	const panelOffset = interpolate(enter, [0, 1], [width * 0.62, 0]);
	const titleOffset = interpolate(enter, [0, 1], [96, 0]);
	const titleOpacity = interpolate(frame, [0, 16], [0, 1], CLAMP);
	const ruleWidth = interpolate(enter, [0, 1], [0, 720], CLAMP);
	const captionOpacity = interpolate(frame, [12, 28], [0, 1], CLAMP);
	const exitOpacity = interpolate(
		frame,
		[durationInFrames - 10, durationInFrames - 1],
		[1, 0],
		CLAMP,
	);
	const backdropShift = interpolate(frame, [0, durationInFrames], [0, -110]);
	const progress = frame / (durationInFrames - 1);

	return (
		<AbsoluteFill
			style={{
				backgroundColor: '#08080a',
				color: '#f6f1e8',
				fontFamily: DISPLAY,
				overflow: 'hidden',
			}}
		>
			<Audio src={staticFile('media/audio/phase0-probe.wav')} />

			{/* Manga halftone + ambient glow */}
			<AbsoluteFill
				style={{
					background:
						'radial-gradient(circle at 74% 48%, rgba(255, 106, 0, 0.2), transparent 46%), linear-gradient(135deg, #0c0c10 0%, #08080a 55%, #0b0908 100%)',
				}}
			/>
			<AbsoluteFill
				style={{
					backgroundImage:
						'radial-gradient(rgba(255, 255, 255, 0.34) 1.4px, transparent 1.7px)',
					backgroundSize: '19px 19px',
					opacity: 0.1,
					WebkitMaskImage:
						'linear-gradient(115deg, rgba(0,0,0,0.95), rgba(0,0,0,0.15) 62%)',
					maskImage:
						'linear-gradient(115deg, rgba(0,0,0,0.95), rgba(0,0,0,0.15) 62%)',
				}}
			/>

			{/* Speed lines */}
			<AbsoluteFill
				style={{
					inset: '-18%',
					transform: `translateX(${backdropShift}px) rotate(-10deg)`,
					background:
						'repeating-linear-gradient(90deg, transparent 0 150px, rgba(255, 106, 0, 0.13) 150px 152px, transparent 152px 310px, rgba(255, 255, 255, 0.06) 310px 312px, transparent 312px 470px)',
					opacity: 0.8,
					WebkitMaskImage:
						'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.9) 34%, rgba(0,0,0,0.35) 72%, transparent 100%)',
					maskImage:
						'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.9) 34%, rgba(0,0,0,0.35) 72%, transparent 100%)',
				}}
			/>

			{/* Orange diagonal panel */}
			<div
				style={{
					position: 'absolute',
					top: '-22%',
					right: '-10%',
					width: '51%',
					height: '144%',
					transform: `translateX(${panelOffset}px) skewX(-8deg)`,
					background:
						'linear-gradient(145deg, #ff7a14 0%, #ff5a00 58%, #c93f00 100%)',
					boxShadow: '-36px 0 90px rgba(255, 106, 0, 0.24)',
					overflow: 'hidden',
				}}
			>
				<div
					style={{
						position: 'absolute',
						inset: 0,
						backgroundImage:
							'radial-gradient(rgba(8, 8, 10, 0.34) 2px, transparent 2.3px)',
						backgroundSize: '22px 22px',
						opacity: 0.42,
					}}
				/>
				<div
					style={{
						position: 'absolute',
						left: '16%',
						top: '25%',
						fontSize: 660,
						lineHeight: 0.8,
						fontWeight: 900,
						letterSpacing: '-0.09em',
						color: 'rgba(8, 8, 10, 0.15)',
					}}
				>
					0
				</div>
				<div
					style={{
						position: 'absolute',
						right: '22%',
						top: '69%',
						padding: '18px 26px 16px',
						backgroundColor: '#08080a',
						color: '#f6f1e8',
						fontFamily: MONO,
						fontSize: 24,
						fontWeight: 700,
						letterSpacing: '0.08em',
						boxShadow: '10px 10px 0 rgba(8, 8, 10, 0.28)',
					}}
				>
					1080p / 30fps / 90f
				</div>
			</div>

			{/* Left editorial content */}
			<div
				style={{
					position: 'absolute',
					left: 108,
					top: 102,
					display: 'flex',
					alignItems: 'center',
					gap: 20,
					fontFamily: MONO,
					fontSize: 26,
					fontWeight: 700,
					letterSpacing: '0.13em',
					opacity: captionOpacity,
				}}
			>
				<span
					style={{
						display: 'inline-block',
						width: 48,
						height: 6,
						backgroundColor: '#ff6a00',
					}}
				/>
				VOICE FORGE // VISUAL SYSTEM
			</div>

			<div
				style={{
					position: 'absolute',
					left: 100,
					top: 284,
					transform: `translateY(${titleOffset}px)`,
					opacity: titleOpacity,
				}}
			>
				<div
					style={{
						fontSize: 188,
						lineHeight: 0.86,
						fontWeight: 900,
						letterSpacing: '-0.065em',
					}}
				>
					VISUAL
				</div>
				<div
					style={{
						fontSize: 188,
						lineHeight: 0.86,
						fontWeight: 900,
						letterSpacing: '-0.065em',
						color: '#ff6a00',
					}}
				>
					FORGE
				</div>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 108,
					top: 650,
					width: ruleWidth,
					height: 3,
					backgroundColor: 'rgba(246, 241, 232, 0.32)',
				}}
			/>

			<div
				style={{
					position: 'absolute',
					left: 108,
					top: 682,
					fontFamily: MONO,
					fontSize: 25,
					fontWeight: 700,
					letterSpacing: '0.08em',
					color: 'rgba(246, 241, 232, 0.78)',
					opacity: captionOpacity,
				}}
			>
				PHASE 0 // RENDER PIPELINE PROBE
			</div>

			{/* Frame-driven waveform card */}
			<div
				style={{
					position: 'absolute',
					left: 108,
					bottom: 104,
					width: 900,
					height: 196,
					padding: '26px 28px 20px',
					border: '1px solid rgba(246, 241, 232, 0.2)',
					backgroundColor: 'rgba(13, 13, 17, 0.88)',
					transform: `translateY(${titleOffset * 0.35}px)`,
					opacity: titleOpacity,
					boxShadow: '18px 18px 0 rgba(0, 0, 0, 0.24)',
				}}
			>
				<div
					style={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						fontFamily: MONO,
						fontSize: 19,
						letterSpacing: '0.1em',
						color: 'rgba(246, 241, 232, 0.62)',
						marginBottom: 12,
					}}
				>
					<span>FRAME-DRIVEN WAVEFORM PROBE</span>
					<span style={{color: '#ff6a00'}}>
						{String(Math.round(progress * 100)).padStart(3, '0')}%
					</span>
				</div>
				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 6,
						height: 88,
					}}
				>
					{Array.from({length: BAR_COUNT}, (_, index) => {
						const wave = Math.abs(
							Math.sin(index * 0.71 + frame * 0.24) *
								Math.sin(index * 0.17 - frame * 0.07 + 0.8),
						);
						const heightPx = 12 + wave * 66;
						const isPlayed = index / BAR_COUNT <= progress;
						return (
							<div
								key={index}
								style={{
									flex: 1,
									height: heightPx,
									borderRadius: 2,
									backgroundColor: isPlayed
										? index % 5 === 0
											? '#f6f1e8'
											: '#ff6a00'
										: 'rgba(246, 241, 232, 0.2)',
								}}
							/>
						);
					})}
				</div>
				<div
					style={{
						position: 'relative',
						height: 3,
						marginTop: 12,
						backgroundColor: 'rgba(246, 241, 232, 0.14)',
					}}
				>
					<div
						style={{
							position: 'absolute',
							inset: 0,
							width: `${progress * 100}%`,
							backgroundColor: '#ff6a00',
						}}
					/>
				</div>
			</div>

			<AbsoluteFill
				style={{
					backgroundColor: '#08080a',
					opacity: 1 - exitOpacity,
					pointerEvents: 'none',
				}}
			/>
		</AbsoluteFill>
	);
};
