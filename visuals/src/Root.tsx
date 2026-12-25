import './lib/fonts';
import {Composition} from 'remotion';
import {HypeReel} from './compositions/HypeReel';
import {Phase0Probe} from './compositions/Phase0Probe';
import {VoiceShort} from './compositions/VoiceShort';
import {
	calculateProjectMetadata,
	getProjectDurationInFrames,
} from './lib/composition';
import {TEMPLATE_CONFIG} from './lib/template-config';
import {PROJECT_REGISTRY} from './projects/registry';
import {Claude56Video} from './claude56/Claude56Video';
import {ReverseProxyBatch1} from './reverseproxy/Batch1';

export const RemotionRoot = () => {
	return (
		<>
			<Composition
				id="Phase0Probe"
				component={Phase0Probe}
				durationInFrames={90}
				fps={30}
				width={1920}
				height={1080}
			/>

			<Composition
				id="Claude56-Explainer"
				component={Claude56Video}
				durationInFrames={1800}
				fps={30}
				width={1920}
				height={1080}
			/>

			<Composition
				id="ReverseProxy-Batch1"
				component={ReverseProxyBatch1}
				durationInFrames={450}
				fps={30}
				width={1080}
				height={1920}
			/>

			{PROJECT_REGISTRY.map(({compositionId, manifest}) => {
				const template = TEMPLATE_CONFIG[manifest.template];
				const ProjectComponent =
					manifest.template === 'hype-reel' ? HypeReel : VoiceShort;

				return (
					<Composition
						key={compositionId}
						id={compositionId}
						component={ProjectComponent}
						width={template.width}
						height={template.height}
						fps={manifest.fps}
						durationInFrames={getProjectDurationInFrames(manifest)}
						defaultProps={{project: manifest}}
						calculateMetadata={calculateProjectMetadata}
					/>
				);
			})}
		</>
	);
};
