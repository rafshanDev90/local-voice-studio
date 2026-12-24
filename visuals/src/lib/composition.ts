import type {CalculateMetadataFunction} from 'remotion';
import {validateProjectManifest, type ProjectManifest} from './schema';
import {TEMPLATE_CONFIG} from './template-config';
import {secondsToFrames} from './timing';

export type ProjectVideoProps = {
	project: ProjectManifest;
};

export const getProjectDurationInFrames = (
	project: ProjectManifest,
): number => {
	const totalSeconds =
		project.audio.durationInSeconds + project.timing.tailSeconds;
	return Math.max(1, secondsToFrames(totalSeconds, project.fps));
};

/**
 * Every project in the registry shares this metadata resolver. Editing the
 * manifest (audio duration, tail, fps) updates duration/dimensions in Studio
 * and during rendering without touching the TSX template.
 */
export const calculateProjectMetadata: CalculateMetadataFunction<
	ProjectVideoProps
> = ({props}) => {
	const project = validateProjectManifest(props.project);
	const template = TEMPLATE_CONFIG[project.template];

	return {
		props: {project},
		durationInFrames: getProjectDurationInFrames(project),
		fps: project.fps,
		width: template.width,
		height: template.height,
		defaultOutName: `visual-forge-${project.slug}`,
	};
};
