import type {CSSProperties, FC} from 'react';
import {Img, staticFile} from 'remotion';
import type {Player} from '../theme/roster';
import {COLORS, FONTS, withAlpha} from '../theme/tokens';

export const CharacterVoiceCard: FC<{
	player: Player;
	accent: string;
	voiceName: string;
	voiceId: string;
	scale?: number;
	style?: CSSProperties;
}> = ({player, accent, voiceName, voiceId, scale = 1, style}) => {
	return (
		<div
			style={{
				position: 'relative',
				width: '100%',
				height: '100%',
				overflow: 'hidden',
				backgroundColor: COLORS.inkSoft,
				border: `1px solid ${withAlpha(accent, 0.62)}`,
				clipPath: 'polygon(0 0, 100% 0, 100% 92%, 91% 100%, 0 100%)',
				boxShadow: `0 30px 80px rgba(0, 0, 0, 0.48), 0 0 52px ${withAlpha(accent, 0.18)}`,
				...style,
			}}
		>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					background: `radial-gradient(circle at 50% 28%, ${withAlpha(accent, 0.34)}, transparent 62%), #0c0c0f`,
				}}
			/>
			<Img
				src={staticFile(player.image)}
				style={{
					position: 'absolute',
					inset: 0,
					width: '100%',
					height: '100%',
					objectFit: 'cover',
					objectPosition: '50% 18%',
					filter: 'saturate(1.05) contrast(1.04)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					backgroundImage:
						'radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1.15px)',
					backgroundSize: `${11 * scale}px ${11 * scale}px`,
					opacity: 0.55,
				}}
			/>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					background:
						'linear-gradient(to top, rgba(8, 8, 10, 0.97) 0%, rgba(8, 8, 10, 0.78) 23%, transparent 59%)',
				}}
			/>

			<div
				style={{
					position: 'absolute',
					left: 24 * scale,
					top: 14 * scale,
					fontFamily: FONTS.display,
					fontSize: 128 * scale,
					lineHeight: 1,
					color: 'rgba(255, 255, 255, 0.16)',
				}}
			>
				{player.number}
			</div>

			<div
				style={{
					position: 'absolute',
					top: 26 * scale,
					right: 24 * scale,
					padding: `${8 * scale}px ${15 * scale}px ${7 * scale}px`,
					backgroundColor: accent,
					color: COLORS.ink,
					fontFamily: FONTS.mono,
					fontWeight: 700,
					fontSize: Math.max(11, 13 * scale),
					letterSpacing: '0.1em',
					lineHeight: 1,
					whiteSpace: 'nowrap',
				}}
			>
				{player.role}
			</div>

			<div
				style={{
					position: 'absolute',
					left: 26 * scale,
					right: 26 * scale,
					bottom: 24 * scale,
				}}
			>
				<div
					style={{
						fontFamily: FONTS.mono,
						fontWeight: 600,
						fontSize: Math.max(10.5, 13 * scale),
						letterSpacing: '0.12em',
						color: withAlpha(COLORS.paper, 0.68),
						marginBottom: 7 * scale,
					}}
				>
					PLAYER #{player.number} // {player.year}
				</div>
				<div
					style={{
						fontFamily: FONTS.body,
						fontWeight: 900,
						fontSize: 48 * scale,
						lineHeight: 0.9,
						letterSpacing: '0.01em',
						textTransform: 'uppercase',
						color: COLORS.paper,
						whiteSpace: 'nowrap',
					}}
				>
					{player.name}{' '}
					<span style={{color: accent}}>{player.surname}</span>
				</div>
				<div
					style={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						gap: 12,
						marginTop: 12 * scale,
						paddingTop: 10 * scale,
						borderTop: `1px solid ${withAlpha(COLORS.paper, 0.2)}`,
						fontFamily: FONTS.mono,
						fontWeight: 600,
						fontSize: Math.max(10, 12.5 * scale),
						letterSpacing: '0.08em',
						color: withAlpha(COLORS.paper, 0.66),
						whiteSpace: 'nowrap',
					}}
				>
					<span>KOKORO // {voiceName.toUpperCase()}</span>
					<span style={{color: accent}}>{voiceId}</span>
				</div>
			</div>
		</div>
	);
};
