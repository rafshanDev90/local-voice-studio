import type {CSSProperties, FC} from 'react';
import {useId} from 'react';
import {COLORS, withAlpha} from '../theme/tokens';

type Point = {x: number; y: number};

const smoothPath = (points: Point[]): string => {
	if (points.length === 0) {
		return '';
	}
	if (points.length === 1) {
		return `M ${points[0].x} ${points[0].y}`;
	}

	const last = points.length - 1;
	let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

	for (let index = 0; index < last; index++) {
		const before = points[Math.max(0, index - 1)];
		const current = points[index];
		const next = points[index + 1];
		const after = points[Math.min(last, index + 2)];

		const control1X = current.x + (next.x - before.x) / 6;
		const control1Y = current.y + (next.y - before.y) / 6;
		const control2X = next.x - (after.x - current.x) / 6;
		const control2Y = next.y - (after.y - current.y) / 6;

		path += ` C ${control1X.toFixed(2)} ${control1Y.toFixed(2)}, ${control2X.toFixed(2)} ${control2Y.toFixed(2)}, ${next.x.toFixed(2)} ${next.y.toFixed(2)}`;
	}

	return path;
};

export const WaveformTrack: FC<{
	values: number[];
	accent: string;
	progress?: number;
	height?: number;
	strokeWidth?: number;
	style?: CSSProperties;
}> = ({values, accent, progress = 1, height = 150, strokeWidth = 3.5, style}) => {
	const clipId = `wave-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
	const clampedProgress = Math.max(0, Math.min(1, progress));
	const samples = values.length > 1 ? values : [0.5, 0.5];
	const points: Point[] = samples.map((value, index) => {
		const x = (index / (samples.length - 1)) * 1000;
		const eased = 0.5 + (value - 0.5) * 0.94;
		const y = 100 + (eased - 0.5) * 172;
		return {x, y: Math.max(8, Math.min(192, y))};
	});
	const path = smoothPath(points);

	return (
		<svg
			viewBox="0 0 1000 200"
			preserveAspectRatio="none"
			style={{
				display: 'block',
				width: '100%',
				height,
				overflow: 'visible',
				...style,
			}}
		>
			<defs>
				<clipPath id={clipId}>
					<rect x="0" y="0" width={1000 * clampedProgress} height="200" />
				</clipPath>
			</defs>

			{[25, 50, 75, 100, 125, 150, 175].map((y) => (
				<line
					key={y}
					x1="0"
					y1={y}
					x2="1000"
					y2={y}
					stroke={withAlpha(COLORS.paper, y === 100 ? 0.18 : 0.07)}
					strokeWidth="1"
					vectorEffect="non-scaling-stroke"
				/>
			))}

			<path
				d={path}
				fill="none"
				stroke={withAlpha(COLORS.paper, 0.22)}
				strokeWidth={strokeWidth}
				strokeLinecap="round"
				strokeLinejoin="round"
				vectorEffect="non-scaling-stroke"
			/>
			<g clipPath={`url(#${clipId})`}>
				<path
					d={path}
					fill="none"
					stroke={accent}
					strokeWidth={strokeWidth}
					strokeLinecap="round"
					strokeLinejoin="round"
					vectorEffect="non-scaling-stroke"
					style={{filter: `drop-shadow(0 0 7px ${withAlpha(accent, 0.56)})`}}
				/>
			</g>
		</svg>
	);
};
