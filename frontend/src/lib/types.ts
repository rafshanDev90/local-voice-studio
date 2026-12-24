export type GeneratedVoice = {
	id: string;
	audioUrl: string;
	remotePath: string | null;
	filename: string;
	voiceId: string;
	voiceLabel: string;
	player: string;
	text: string;
	mode: 'sync' | 'async';
	speed: number;
	latency: string;
	createdAt: string;
};
