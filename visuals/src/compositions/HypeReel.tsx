import type {FC} from 'react';
import type {ProjectVideoProps} from '../lib/composition';
import {
	HypeCharacterScene,
	HypeEndScene,
	HypeHookScene,
	HypeWaveformScene,
} from '../scenes/HypeReelScenes';
import {ProjectVideo, type SceneComponentMap} from './ProjectVideo';

const hypeScenes: SceneComponentMap = {
	hook: HypeHookScene,
	waveform: HypeWaveformScene,
	character: HypeCharacterScene,
	end: HypeEndScene,
};

/** 16:9 Hype Reel template: 1920×1080. */
export const HypeReel: FC<ProjectVideoProps> = ({project}) => (
	<ProjectVideo
		project={project}
		orientation="landscape"
		sceneComponents={hypeScenes}
	/>
);
