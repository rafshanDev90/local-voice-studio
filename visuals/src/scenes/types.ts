import type {VoiceAnalysis} from '../lib/audio';
import type {ProjectManifest, ProjectScene} from '../lib/schema';
import type {Player} from '../theme/roster';

export type SceneRenderProps = {
	scene: ProjectScene;
	project: ProjectManifest;
	player: Player;
	accent: string;
	analysis: VoiceAnalysis;
	globalFrame: number;
};
