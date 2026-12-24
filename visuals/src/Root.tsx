import {Composition} from 'remotion';
import {Phase0Probe} from './compositions/Phase0Probe';

export const RemotionRoot = () => {
	return (
		<Composition
			id="Phase0Probe"
			component={Phase0Probe}
			durationInFrames={90}
			fps={30}
			width={1920}
			height={1080}
		/>
	);
};
