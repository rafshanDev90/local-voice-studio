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
import {fitTitleSize, formatTimecode} from '../lib/timing';
import {CLAMP, COLORS, FONTS, withAlpha} from '../theme/tokens';
import type {SceneRenderProps} from './types';

export const ShortHookScene: FC<SceneRenderProps> = ({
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
	const titleSize = fitTitleSize(scene.title, 850, 144, 80);
	const panelY = interpolate(enter, [0, 1], [260, 0]);
	const cardX = interpolate(enter, [0, 1], [360, 0]);
	const textY = interpolate(enter, [0, 1], [56, 0]);
	const chipsOpacity = interpolate(frame, [9, 22], [0, 1], CLAMP);

	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					left: 474,
					top: 548,
					width: 505,
					height: 546,
					transform: `translateY(${panelY}px) skewX(-9deg)`,
					background: `linear-gradient(155deg, ${withAlpha(accent, 0.96)} 0%, ${withAlpha(accent, 0.72)} 62%, ${withAlpha(COLORS.orangeDeep, 0.86)} 100%)`,
					clipPath: 'polygon(13% 0, 100% 0, 100% 100%, 0 100%)',
					boxShadow: `0 0 90px ${withAlpha(accent, 0.22)}`,
				}}
			/>

			<div
				style={{
					position: 'absolute',
					left: 52,
					top: 610,
					fontFamily: FONTS.display,
					fontSize: 360,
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
					left: 72,
					top: 244,
					width: 880,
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
					subtitleSize={32}
					kickerSize={19}
					maxWidth={880}
					subtitleMaxWidth={430}
				/>
				<MetaChips
					items={[
						`VOICE ${project.audio.voiceName.toUpperCase()}`,
						project.audio.voiceId,
						`PACE ${project.audio.speed.toFixed(1)}x`,
					]}
					accent={accent}
					compact
					style={{marginTop: 26, maxWidth: 420, opacity: chipsOpacity}}
				/>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 522,
					top: 574,
					width: 430,
					height: 490,
					transform: `translateX(${cardX}px) rotate(1.4deg)`,
					zIndex: 3,
				}}
			>
				<CharacterVoiceCard
					player={player}
					accent={accent}
					voiceName={project.audio.voiceName}
					voiceId={project.audio.voiceId}
					scale={0.66}
				/>
			</div>
		</AbsoluteFill>
	);
};

export const ShortWaveformScene: FC<SceneRenderProps> = ({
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
	const titleSize = fitTitleSize(scene.title, 870, 96, 64);
	const audioProgress = Math.min(
		1,
		analysis.audioTime / project.audio.durationInSeconds,
	);
	const panelY = interpolate(enter, [0, 1], [48, 0]);
	const borderColor = withAlpha(accent, 0.28 + analysis.energy * 0.48);

	return (
		<AbsoluteFill>
			<div
				style={{
					position: 'absolute',
					left: 72,
					top: 204,
					width: 880,
					transform: `translateY(${interpolate(enter, [0, 1], [34, 0])}px)`,
					opacity: interpolate(frame, [0, 10], [0, 1], CLAMP),
				}}
			>
				<LowerThird
					kicker={scene.kicker}
					title={scene.title}
					subtitle={scene.subtitle}
					accent={accent}
					titleSize={titleSize}
					subtitleSize={26}
					kickerSize={18}
					maxWidth={880}
				/>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 72,
					top: 486,
					width: 880,
					height: 238,
					padding: '18px 20px 14px',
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
						fontSize: 15,
						fontWeight: 700,
						letterSpacing: '0.1em',
						color: withAlpha(COLORS.paper, 0.65),
					}}
				>
					<span>LIVE SPECTRUM</span>
					<span style={{color: accent}}>
						{formatTimecode(analysis.audioTime)} /{' '}
						{formatTimecode(project.audio.durationInSeconds)}
					</span>
				</div>
				<SpectrumBars
					values={analysis.spectrum}
					accent={accent}
					height={134}
					gap={4}
					style={{marginTop: 11}}
				/>
				<div
					style={{
						position: 'relative',
						height: 3,
						marginTop: 9,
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
					left: 72,
					top: 746,
					width: 880,
					height: 206,
					padding: '16px 20px 12px',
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
						fontSize: 15,
						fontWeight: 700,
						letterSpacing: '0.1em',
						color: withAlpha(COLORS.paper, 0.65),
					}}
				>
					<span>VOICE WAVEFORM // 0.2s</span>
					<span>
						F{String(globalFrame).padStart(4, '0')} //{' '}
						{Math.round(audioProgress * 100)}%
					</span>
				</div>
				<WaveformTrack
					values={analysis.waveform}
					accent={accent}
					progress={audioProgress}
					height={136}
					strokeWidth={4}
					style={{marginTop: 6}}
				/>
			</div>

			<MetaChips
				items={[
					`VOICE ${project.audio.voiceName.toUpperCase()} // ${project.audio.voiceId}`,
					`${Math.round(project.audio.sampleRate / 1000)} kHz MONO`,
				]}
				accent={accent}
				compact
				style={{position: 'absolute', left: 72, top: 974, width: 880}}
			/>
		</AbsoluteFill>
	);
};

export const ShortCharacterScene: FC<SceneRenderProps> = ({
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
	const titleSize = fitTitleSize(scene.title, 870, 96, 66);
	const cardY = interpolate(enter, [0, 1], [170, 0]);
	const textY = interpolate(enter, [0, 1], [34, 0]);

	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<div
				style={{
					position: 'absolute',
					left: 52,
					top: 462,
					width: 448,
					height: 500,
					transform: `translateY(${interpolate(enter, [0, 1], [90, 0])}px) skewX(-8deg)`,
					background: `linear-gradient(155deg, ${withAlpha(accent, 0.36)} 0%, ${withAlpha(accent, 0.08)} 70%, transparent 100%)`,
					borderLeft: `2px solid ${withAlpha(accent, 0.4)}`,
					opacity: interpolate(frame, [0, 10], [0, 1], CLAMP),
				}}
			/>

			<div
				style={{
					position: 'absolute',
					left: 72,
					top: 178,
					width: 880,
					transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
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
					subtitleSize={28}
					kickerSize={18}
					maxWidth={880}
				/>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 72,
					top: 474,
					width: 404,
					height: 500,
					transform: `translateY(${cardY}px) rotate(-1.2deg)`,
					zIndex: 3,
				}}
			>
				<CharacterVoiceCard
					player={player}
					accent={accent}
					voiceName={project.audio.voiceName}
					voiceId={project.audio.voiceId}
					scale={0.62}
				/>
			</div>

			<div
				style={{
					position: 'absolute',
					left: 500,
					top: 466,
					width: 452,
					transform: `translateY(${textY}px)`,
					opacity: interpolate(frame, [4, 15], [0, 1], CLAMP),
					zIndex: 2,
				}}
			>
				<div
					style={{
						fontFamily: FONTS.display,
						fontSize: 142,
						lineHeight: 0.8,
						color: accent,
					}}
				>
					#{player.number}
				</div>
				<div
					style={{
						marginTop: 8,
						fontFamily: FONTS.body,
						fontWeight: 900,
						fontSize: 44,
						lineHeight: 0.92,
						textTransform: 'uppercase',
					}}
				>
					{player.name}{' '}
					<span style={{color: accent}}>{player.surname}</span>
				</div>
				<div
					style={{
						marginTop: 10,
						fontFamily: FONTS.mono,
						fontSize: 16,
						fontWeight: 600,
						letterSpacing: '0.1em',
						color: withAlpha(COLORS.paper, 0.62),
					}}
				>
					{player.role} // {player.year}
				</div>

				<ScoreboardPanel
					title="SCOUTING REPORT"
					accent={accent}
					compact
					style={{marginTop: 20}}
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
		</AbsoluteFill>
	);
};

export const ShortEndScene: FC<SceneRenderProps> = ({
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
			orientation="portrait"
			waveform={analysis.voiceprint}
			energy={analysis.energy}
		/>
	);
};
