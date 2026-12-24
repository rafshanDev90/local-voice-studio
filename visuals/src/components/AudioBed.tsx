import {Audio} from '@remotion/media';
import type {FC} from 'react';
import {staticFile} from 'remotion';

export const AudioBed: FC<{src: string; name?: string}> = ({
	src,
	name = 'Voice Forge take',
}) => {
	return <Audio src={staticFile(src)} name={name} />;
};
