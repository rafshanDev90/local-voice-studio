import type {FC} from 'react';
import {
	AbsoluteFill,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {CharacterVoiceCard} from '../components/CharacterVoiceCard';
import {EndCard} from '../components/EndCard';
import {LowerThird} from '../components/LowerThird';
import {MetaChips} from '../components/MetaChips';
import {ScoreboardPanel} from '../components/ScoreboardPanel';
import {SpectrumBars} from '../components/SpectrumBars';
import {WaveformTrack} from '../components/WaveformTrack';
import {formatTimecode, fitTitleSize} from '../lib/timing';
import {CLAMP, COLORS, FONTS, withAlpha} from '../theme/tokens';
import type {SceneRenderProps} from './types';

export const HypeHookScene: FC<SceneRenderProps> = ({
	scene,
	project,
	player,
	accent,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({
		frame,
		fps,
		config: {damping: 15, stiffness: 125, mass: 0.78},
	});
	const titleSize = fitTitleSize(scene.title, 960, 166, 86);
	const panelX = interpolate(enter, [0, 1], [640, 0]);
	const cardX = interpolate(enter, [0, 1], [700, 0]);
	const textY = interpolate(enter, [0, 1], [70, 0]);
	const chipsOpacity = interpolate(frame, [10, 24], [0, 1], CLAMP);

	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					top: 56,
					right: -80,
					width: 770,
					height: 930,
					transform: `translateX(${panelX}px)`,
					background: `linear-gradient(150deg, ${withAlpha(accent, 0.3)} 0%, ${withAlpha(accent, 0.08)} 62%, transparent 100%)`,
					clipPath: 'polygon(17% 0, 100% 0, 100% 100%, 0 100%)',
					borderLeft: `2px solid ${withAlpha(accent, 0.35)}`,
					boxShadow: `-30px 0 90px ${withAlpha(accent, 0.12)}`,
				}}
			/>

			<div
				style={{
					position: 'absolute',
					left: 84,
					top: 166,
					width: 980,
					transform: `translateY(${textY}px)`,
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
					subtitleSize={38}
					kickerSize={22}
					maxWidth={960}
				/>
				<MetaChips
					items={[
						`VOICE ${project.audio.voiceName.toUpperCase()}`,
						project.audio.voiceId,
						`PACE ${project.audio.speed.toFixed(1)}x`,
						`${Math.round(project.audio.sampleRate / 1000)} kHz WAV`,
					]}
					accent={accent}
					style={{marginTop: 34, opacity: chipsOpacity}}
				/>
			</div>

			<div
				style={{
					position: 'absolute',
					right: 88,
					top: 132,
					width: 580,
					height: 704,
					transform: `translateX(${cardX}px) rotate(-1.6deg)`,
					zIndex: 3,
				}}
			>
				<CharacterVoiceCard
					player={player}
					accent={accent}
					voiceName={project.audio.voiceName}
					voiceId={project.audio.voiceId}
					scale={0.9}
				/>
			</div>
		</AbsoluteFill>
	);
};

export const HypeWaveformScene: FC<SceneRenderProps> = ({
	scene,
	project,
	accent,
	analysis,
	globalFrame,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({
		frame,
		fps,
		config: {damping: 17, stiffness: 140, mass: 0.72},
	});
	const titleSize = fitTitleSize(scene.title, 1500, 96, 64);
	const audioProgress = Math.min(
		1,
		analysis.audioTime / project.audio.durationInSeconds,
	);
	const panelY = interpolate(enter, [0, 1], [56, 0]);
	const borderColor = withAlpha(accent, 0.28 + analysis.energy * 0.48);

	return (
		<AbsoluteFill>
			<div
				style={{
					position: 'absolute',
					left: 84,
					top: 110,
					right: 84,
					transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)`,
					opacity: interpolate(frame, [0, 10], [0, 1], CLAMP),
				}}
			>
				<LowerThird
					kicker={scene.kicker}
					title={scene.title}
					subtitle={scene.subtitle}
					accent={accent}
					titleSize={titleSize}
					subtitleSize={27}
					kickerSize={19}
				/>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 84,
					top: 392,
					width: 1752,
					height: 228,
					padding: '18px 26px 14px',
					boxSizing: 'border-box',
					backgroundColor: 'rgba(13, 13, 17, 0.9)',
					border: `1px solid ${borderColor}`,
					borderLeft: `5px solid ${accent}`,
					boxShadow: `0 24px 64px rgba(0, 0, 0, 0.32), 0 0 ${26 + analysis.energy * 34}px ${withAlpha(accent, 0.1 + analysis.energy * 0.14)}`,
					transform: `translateY(${panelY}px)`,
					opacity: interpolate(frame, [2, 13], [0, 1], CLAMP),
				}}
			>
				<div
					style={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						fontFamily: FONTS.mono,
						fontSize: 17,
						fontWeight: 700,
						letterSpacing: '0.12em',
						color: withAlpha(COLORS.paper, 0.65),
					}}
				>
					<span>LIVE SPECTRUM // 64 BANDS</span>
					<span style={{color: accent}}>
						{formatTimecode(analysis.audioTime)} /{' '}
						{formatTimecode(project.audio.durationInSeconds)}
					</span>
				</div>
				<SpectrumBars
					values={analysis.spectrum}
					accent={accent}
					height={122}
					gap={5}
					style={{marginTop: 10}}
				/>
				<div
					style={{
						position: 'relative',
						height: 3,
						marginTop: 8,
						backgroundColor: withAlpha(COLORS.paper, 0.14),
					}}
				>
					<div
						style={{
							position: 'absolute',
							inset: 0,
							width: `${audioProgress * 100}%`,
							backgroundColor: accent,
							boxShadow: `0 0 12px ${withAlpha(accent, 0.55)}`,
						}}
					/>
				</div>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 84,
					top: 646,
					width: 1752,
					height: 200,
					padding: '16px 26px 12px',
					boxSizing: 'border-box',
					backgroundColor: 'rgba(13, 13, 17, 0.9)',
					border: `1px solid ${withAlpha(COLORS.paper, 0.16)}`,
					borderLeft: `5px solid ${accent}`,
					boxShadow: '0 24px 64px rgba(0, 0, 0, 0.32)',
					transform: `translateY(${panelY}px)`,
					opacity: interpolate(frame, [5, 16], [0, 1], CLAMP),
				}}
			>
				<div
					style={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						fontFamily: FONTS.mono,
						fontSize: 17,
						fontWeight: 700,
						letterSpacing: '0.12em',
						color: withAlpha(COLORS.paper, 0.65),
					}}
				>
					<span>VOICE WAVEFORM // 0.2s WINDOW</span>
					<span>
						FRAME {String(globalFrame).padStart(4, '0')} //{' '}
						{Math.round(audioProgress * 100)}%
					</span>
				</div>
				<WaveformTrack
					values={analysis.waveform}
					accent={accent}
					progress={audioProgress}
					height={126}
					strokeWidth={3.5}
					style={{marginTop: 6}}
				/>
			</div>
		</AbsoluteFill>
	);
};

export const HypeCharacterScene: FC<SceneRenderProps> = ({
	scene,
	project,
	player,
	accent,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const enter = spring({
		frame,
		fps,
		config: {damping: 16, stiffness: 122, mass: 0.8},
	});
	const titleSize = fitTitleSize(scene.title, 930, 130, 78);
	const cardX = interpolate(enter, [0, 1], [260, 0]);
	const textX = interpolate(enter, [0, 1], [-50, 0]);

	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					right: 48,
					top: 56,
					fontFamily: FONTS.display,
					fontSize: 470,
					lineHeight: 0.8,
					color: withAlpha(accent, 0.14),
					zIndex: 0,
				}}
			>
				{player.number}
			</div>

			<div
				style={{
					position: 'absolute',
					left: 84,
					top: 124,
					width: 1010,
					transform: `translateX(${textX}px)`,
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
					subtitleSize={34}
					kickerSize={21}
					maxWidth={920}
				/>

				<div
					style={{
						display: 'flex',
						alignItems: 'center',
						gap: 20,
						marginTop: 24,
					}}
				>
					<div
						style={{
							width: 108,
							height: 92,
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
							backgroundColor: accent,
							color: COLORS.ink,
							fontFamily: FONTS.display,
							fontSize: 74,
							lineHeight: 1,
							clipPath: 'polygon(0 0, 100% 0, 100% 82%, 82% 100%, 0 100%)',
							flexShrink: 0,
						}}
					>
						#{player.number}
					</div>
					<div>
						<div
							style={{
								fontFamily: FONTS.body,
								fontWeight: 900,
								fontSize: 46,
								lineHeight: 0.95,
								letterSpacing: '0.01em',
								textTransform: 'uppercase',
							}}
						>
							{player.name} <span style={{color: accent}}>{player.surname}</span>
						</div>
						<div
							style={{
								marginTop: 7,
								fontFamily: FONTS.mono,
								fontWeight: 600,
								fontSize: 17,
								letterSpacing: '0.12em',
								color: withAlpha(COLORS.paper, 0.62),
							}}
						>
							{player.role} // {player.year} // KARASUNO #{player.number}
						</div>
					</div>
				</div>

				<ScoreboardPanel
					title="KARASUNO SCOUTING REPORT"
					accent={accent}
					style={{marginTop: 24, width: 760}}
					rows={[
						...player.stats.map((stat) => ({
							label: stat.label,
							value: stat.value,
							progress: stat.value,
						})),
						{
							label: 'KOKORO VOICE',
							value: `${project.audio.voiceName.toUpperCase()} / ${project.audio.voiceId}`,
							accent: true,
							mono: true,
						},
					]}
				/>
			</div>

			<div
				style={{
					position: 'absolute',
					right: 86,
					top: 108,
					width: 610,
					height: 730,
					transform: `translateX(${cardX}px) translateY(${interpolate(enter, [0, 1], [50, 0])}px) rotate(1.2deg)`,
					zIndex: 3,
				}}
			>
				<CharacterVoiceCard
					player={player}
					accent={accent}
					voiceName={project.audio.voiceName}
					voiceId={project.audio.voiceId}
					scale={0.92}
				/>
			</div>
		</AbsoluteFill>
	);
};

export const HypeEndScene: FC<SceneRenderProps> = ({
	scene,
	project,
	player,
	accent,
	analysis,
}) => {
	return (
		<EndCard
			scene={scene}
			project={project}
			player={player}
			accent={accent}
			orientation="landscape"
			waveform={analysis.voiceprint}
			energy={analysis.energy}
		/>
	);
};
