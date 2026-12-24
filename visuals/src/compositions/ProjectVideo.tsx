import type {ComponentType, FC} from 'react';
import {
	AbsoluteFill,
	Sequence,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import {AudioBed} from '../components/AudioBed';
import {KineticCaptions} from '../components/KineticCaptions';
import {MangaBackdrop} from '../components/MangaBackdrop';
import {SceneTransition} from '../components/SceneTransition';
import {useVoiceAnalysis} from '../lib/audio';
import type {ProjectVideoProps} from '../lib/composition';
import type {SceneType} from '../lib/schema';
import {secondsToFrames} from '../lib/timing';
import type {SceneRenderProps} from '../scenes/types';
import {getPlayer} from '../theme/roster';
import {COLORS, withAlpha} from '../theme/tokens';

export type SceneComponentMap = Record<SceneType, ComponentType<SceneRenderProps>>;

/**
 * Shared engine for both templates. The manifest drives audio, timing,
 * character, copy, captions and orientation; scenes only handle layout and
 * their own entrance motion. All analysis values come from the real audio.
 */
export const ProjectVideo: FC<
	ProjectVideoProps & {
		orientation: 'landscape' | 'portrait';
		sceneComponents: SceneComponentMap;
	}
> = ({project, orientation, sceneComponents}) => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();
	const player = getPlayer(project.playerId);
	const accent = project.accent ?? player.accent;

	const analysis = useVoiceAnalysis({
		src: staticFile(project.audio.src),
		frame,
		fps,
		durationInFrames,
		audioDurationInSeconds: project.audio.durationInSeconds,
	});

	const audioProgress = Math.max(
		0,
		Math.min(1, analysis.audioTime / project.audio.durationInSeconds),
	);
	const boundaries = project.scenes
		.slice(1)
		.map((scene) => secondsToFrames(scene.start, fps));

	return (
		<AbsoluteFill
			style={{
				backgroundColor: COLORS.ink,
				color: COLORS.paper,
				overflow: 'hidden',
			}}
		>
			<AudioBed
				src={project.audio.src}
				name={`${project.title} — ${player.name} ${player.surname}`}
			/>

			<MangaBackdrop accent={accent} orientation={orientation} />

			{project.scenes.map((scene) => {
				const from = secondsToFrames(scene.start, fps);
				const endFrame = secondsToFrames(scene.end, fps);
				const sceneDuration = Math.max(1, endFrame - from);
				const SceneComponent = sceneComponents[scene.type];
				const label = `${scene.type}: ${scene.title.replace(/\s+/g, ' ')}`;

				return (
					<Sequence
						key={`${scene.type}-${scene.start}`}
						from={from}
						durationInFrames={sceneDuration}
						name={label}
					>
						<SceneComponent
							scene={scene}
							project={project}
							player={player}
							accent={accent}
							analysis={analysis}
							globalFrame={frame}
						/>
					</Sequence>
				);
			})}

			<KineticCaptions
				captions={project.captions}
				frame={frame}
				fps={fps}
				accent={accent}
				variant={orientation}
			/>

			<SceneTransition boundaries={boundaries} accent={accent} />

			{/* Full-take progress rail driven by the real analyzed audio clock */}
			<div
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					bottom: 0,
					height: 7,
					backgroundColor: withAlpha(COLORS.paper, 0.12),
					zIndex: 45,
				}}
			>
				<div
					style={{
						width: `${audioProgress * 100}%`,
						height: '100%',
						backgroundColor: accent,
						boxShadow: `0 0 16px ${withAlpha(accent, 0.7)}`,
					}}
				/>
			</div>
		</AbsoluteFill>
	);
};
