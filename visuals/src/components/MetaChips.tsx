import type {CSSProperties, FC} from 'react';
import {COLORS, FONTS, withAlpha} from '../theme/tokens';

export const MetaChips: FC<{
	items: string[];
	accent: string;
	compact?: boolean;
	style?: CSSProperties;
}> = ({items, accent, compact = false, style}) => {
	return (
		<div
			style={{
				display: 'flex',
				flexWrap: 'wrap',
				gap: compact ? 9 : 12,
				...style,
			}}
		>
			{items.map((item, index) => (
				<span
					key={item}
					style={{
						padding: compact ? '7px 12px 6px' : '10px 16px 9px',
						backgroundColor:
							index === 0 ? accent : 'rgba(8, 8, 10, 0.62)',
						border:
							index === 0
								? `1px solid ${accent}`
								: `1px solid ${withAlpha(COLORS.paper, 0.22)}`,
						color: index === 0 ? COLORS.ink : COLORS.paper,
						fontFamily: FONTS.mono,
						fontSize: compact ? 15 : 18,
						fontWeight: 700,
						letterSpacing: '0.07em',
						lineHeight: 1,
						whiteSpace: 'nowrap',
					}}
				>
					{item}
				</span>
			))}
		</div>
	);
};
