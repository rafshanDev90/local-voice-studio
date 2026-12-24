import type {FC} from 'react';
import {
	AbsoluteFill,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import type {ProjectManifest, ProjectScene} from '../lib/schema';
import {fitTitleSize} from '../lib/timing';
import type {Player} from '../theme/roster';
import {CLAMP, COLORS, FONTS, withAlpha} from '../theme/tokens';
import {CharacterVoiceCard} from './CharacterVoiceCard';
import {LowerThird} from './LowerThird';
import {MetaChips} from './MetaChips';
import {WaveformTrack} from './WaveformTrack';

export const EndCard: FC<{
	scene: ProjectScene;
	project: ProjectManifest;
	player: Player;
	accent: string;
	orientation: 'landscape' | 'portrait';
	waveform: number[];
	energy: number;
}> = ({
	scene,
	project,
	player,
	accent,
	orientation,
	waveform,
	energy,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const isLandscape = orientation === 'landscape';
	const enter = spring({
		frame,
		fps,
		config: {damping: 16, stiffness: 118, mass: 0.8},
	});
	const settle = interpolate(enter, [0, 1], [0, 1], CLAMP);
	const titleSize = isLandscape
		? fitTitleSize(scene.title, 980, 152, 86)
		: fitTitleSize(scene.title, 860, 120, 78);
	const chips = [
		`VOICE ${project.audio.voiceName.toUpperCase()}`,
		project.audio.voiceId,
		`PACE ${project.audio.speed.toFixed(1)}x`,
		`${Math.round(project.audio.sampleRate / 1000)} kHz WAV`,
	];

	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					...(isLandscape
						? {top: '-8%', bottom: '-12%', right: '-11%', width: '47%'}
						: {top: 604, left: '22%', width: '66%', height: 474}),
					transform: isLandscape
						? `translateX(${interpolate(settle, [0, 1], ['46%', '0%'])})
								skewX(-9deg)`
						: `translateY(${interpolate(settle, [0, 1], ['42%', '0%'])})
								skewX(-9deg)`,
					background: `linear-gradient(150deg, ${withAlpha(accent, 0.95)} 0%, ${withAlpha(accent, 0.8)} 58%, ${withAlpha(COLORS.orangeDeep, 0.86)} 100%)`,
					boxShadow: `0 0 100px ${withAlpha(accent, 0.24)}`,
				}}
			/>

			<div
				style={{
					position: 'absolute',
					...(isLandscape
						? {right: 54, top: 72, fontSize: 470}
						: {left: 88, top: 520, fontSize: 340}),
					fontFamily: FONTS.display,
					lineHeight: 0.8,
					color: withAlpha(accent, isLandscape ? 0.16 : 0.2),
					transform: `translateY(${interpolate(settle, [0, 1], [50, 0])}px)`,
					zIndex: 1,
				}}
			>
				{player.number}
			</div>

			<div
				style={{
					position: 'absolute',
					...(isLandscape
						? {left: 84, top: 156, width: 1030}
						: {left: 72, right: 128, top: 190}),
					transform: `translateY(${interpolate(settle, [0, 1], [64, 0])}px)`,
					opacity: interpolate(frame, [0, 10], [0, 1], CLAMP),
					zIndex: 2,
				}}
			>
				<LowerThird
					kicker={scene.kicker}
					title={scene.title}
					subtitle={scene.subtitle}
					accent={accent}
					titleSize={titleSize}
					subtitleSize={isLandscape ? 38 : 29}
					kickerSize={isLandscape ? 23 : 19}
					maxWidth={isLandscape ? undefined : 880}
				/>

				<MetaChips
					items={chips}
					accent={accent}
					compact={!isLandscape}
					style={{marginTop: isLandscape ? 34 : 24}}
				/>

				{isLandscape ? (
					<div
						style={{
							marginTop: 28,
							width: 960,
							padding: '15px 20px 10px',
							boxSizing: 'border-box',
							backgroundColor: 'rgba(8, 8, 10, 0.62)',
							border: `1px solid ${withAlpha(COLORS.paper, 0.16)}`,
							borderLeft: `4px solid ${accent}`,
						}}
					>
						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								fontFamily: FONTS.mono,
								fontSize: 15,
								fontWeight: 600,
								letterSpacing: '0.11em',
								color: withAlpha(COLORS.paper, 0.62),
								marginBottom: 6,
							}}
						>
							<span>VOICE PRINT // FULL TAKE</span>
							<span style={{color: accent}}>{project.content.cta}</span>
						</div>
						<WaveformTrack
							values={waveform}
							accent={accent}
							progress={1}
							height={64}
							strokeWidth={3}
						/>
					</div>
				) : null}
			</div>

			<div
				style={{
					position: 'absolute',
					...(isLandscape
						? {right: 92, top: 126, width: 568, height: 710}
						: {left: 332, top: 628, width: 360, height: 442}),
					transform: isLandscape
						? `translateX(${interpolate(settle, [0, 1], [320, 0])}px)
								translateY(${interpolate(settle, [0, 1], [26, 0])}px)
								rotate(${interpolate(settle, [0, 1], [5, 1.4])}deg)`
						: `translateY(${interpolate(settle, [0, 1], [90, 0])}px)
								scale(${1 + energy * 0.012})`,
					zIndex: 3,
				}}
			>
				<div
					style={{
						position: 'absolute',
						inset: isLandscape ? -16 : -11,
						border: `1px solid ${withAlpha(COLORS.paper, 0.3)}`,
						transform: `rotate(${isLandscape ? -2.2 : -2.6}deg) scale(${1 + energy * 0.035})`,
						pointerEvents: 'none',
					}}
				/>
				<CharacterVoiceCard
					player={player}
					accent={accent}
					voiceName={project.audio.voiceName}
					voiceId={project.audio.voiceId}
					scale={isLandscape ? 0.9 : 0.58}
				/>
			</div>

			{!isLandscape ? (
				<>
					<div
						style={{
							position: 'absolute',
							left: 72,
							right: 128,
							top: 1304,
							padding: '12px 18px 10px',
							boxSizing: 'border-box',
							backgroundColor: 'rgba(8, 8, 10, 0.62)',
							border: `1px solid ${withAlpha(COLORS.paper, 0.16)}`,
							borderLeft: `4px solid ${accent}`,
							zIndex: 4,
						}}
					>
						<div
							style={{
								display: 'flex',
								justifyContent: 'space-between',
								alignItems: 'center',
								fontFamily: FONTS.mono,
								fontSize: 13,
								fontWeight: 600,
								letterSpacing: '0.11em',
								color: withAlpha(COLORS.paper, 0.62),
								marginBottom: 5,
							}}
						>
							<span>VOICE PRINT // FULL TAKE</span>
							<span style={{color: accent}}>{project.content.cta}</span>
						</div>
						<WaveformTrack
							values={waveform}
							accent={accent}
							progress={1}
							height={52}
							strokeWidth={3}
						/>
					</div>

					<div
						style={{
							position: 'absolute',
							left: 72,
							right: 128,
							top: 1462,
							display: 'flex',
							justifyContent: 'space-between',
							fontFamily: FONTS.mono,
							fontSize: 18,
							fontWeight: 600,
							letterSpacing: '0.12em',
							color: withAlpha(COLORS.paper, 0.52),
						}}
					>
						<span>{project.content.brand}</span>
						<span>{project.content.handle}</span>
					</div>
				</>
			) : null}
		</AbsoluteFill>
	);
};
