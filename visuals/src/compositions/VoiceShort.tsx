import type {FC} from 'react';
import type {ProjectVideoProps} from '../lib/composition';
import {
	ShortCharacterScene,
	ShortEndScene,
	ShortHookScene,
	ShortWaveformScene,
} from '../scenes/VoiceShortScenes';
import {ProjectVideo, type SceneComponentMap} from './ProjectVideo';

const shortScenes: SceneComponentMap = {
	hook: ShortHookScene,
	waveform: ShortWaveformScene,
	character: ShortCharacterScene,
	end: ShortEndScene,
};

/** 9:16 Voice Short template: 1080×1920. */
export const VoiceShort: FC<ProjectVideoProps> = ({project}) => (
	<ProjectVideo
		project={project}
		orientation="portrait"
		sceneComponents={shortScenes}
	/>
);
