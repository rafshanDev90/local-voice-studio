export const TEMPLATE_IDS = ['hype-reel', 'voice-short'] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const TEMPLATE_CONFIG: Record<
	TemplateId,
	{
		label: string;
		width: number;
		height: number;
		orientation: 'landscape' | 'portrait';
		defaultTailSeconds: number;
	}
> = {
	'hype-reel': {
		label: 'Hype Reel',
		width: 1920,
		height: 1080,
		orientation: 'landscape',
		defaultTailSeconds: 0.8,
	},
	'voice-short': {
		label: 'Voice Short',
		width: 1080,
		height: 1920,
		orientation: 'portrait',
		defaultTailSeconds: 0.5,
	},
};
