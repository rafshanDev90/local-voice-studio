import type {FC} from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {C} from './theme';
import {HookScene} from './HookScene';
import {CoreScene} from './CoreScene';
import {ThreeDScene} from './ThreeDScene';
import {VerdictScene} from './VerdictScene';
import {CtaScene} from './CtaScene';

/**
 * Claude Opus 5.6 & Sonnet 5.6 — 60 s explainer (1800f @ 30fps).
 *
 * Global timeline:
 *   A  Hook      0–192    (192f)   runs 200f for overlap
 *   B  Core      192–720  (528f)   runs 536f for overlap
 *   C  3D Builds 720–1164 (444f)   runs 452f for overlap
 *   D  Verdict   1164–1380 (216f)
 *   E  CTA       1380–1800 (420f)
 */
export const Claude56Video: FC = () => {
	return (
		<AbsoluteFill style={{backgroundColor: C.ink}}>
			<Sequence from={0} durationInFrames={200}>
				<HookScene />
			</Sequence>

			<Sequence from={192} durationInFrames={536}>
				<CoreScene />
			</Sequence>

			<Sequence from={720} durationInFrames={452}>
				<ThreeDScene />
			</Sequence>

			<Sequence from={1164} durationInFrames={224}>
				<VerdictScene />
			</Sequence>

			<Sequence from={1380} durationInFrames={420}>
				<CtaScene />
			</Sequence>
		</AbsoluteFill>
	);
};
