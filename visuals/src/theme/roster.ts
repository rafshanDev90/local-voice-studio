export const PLAYER_IDS = [
	'asahi',
	'nishinoya',
	'tobio',
	'shoyo',
	'tsukishima',
] as const;

export type PlayerId = (typeof PLAYER_IDS)[number];

export type PlayerStat = {
	label: string;
	value: number;
};

export type Player = {
	id: PlayerId;
	name: string;
	surname: string;
	title: string;
	number: string;
	year: string;
	role: string;
	image: string;
	accent: string;
	soft: string;
	quote: string;
	voice: string;
	stats: PlayerStat[];
};

export const PLAYERS: Record<PlayerId, Player> = {
	asahi: {
		id: 'asahi',
		name: 'ASAHI',
		surname: 'AZUMANE',
		title: 'THE ACE',
		number: '3',
		year: '3RD YEAR',
		role: 'WING SPIKER',
		image: 'characters/Asahi Azumane.svg',
		accent: '#2b8fe6',
		soft: '#9cd3ff',
		quote: 'Height is not the only thing that makes an ace.',
		voice: 'am_michael',
		stats: [
			{label: 'POWER', value: 97},
			{label: 'SERVE', value: 93},
			{label: 'PRESSURE', value: 94},
		],
	},
	nishinoya: {
		id: 'nishinoya',
		name: 'YU',
		surname: 'NISHINOYA',
		title: 'THE LIBERO',
		number: '4',
		year: '2ND YEAR',
		role: 'LIBERO',
		image: 'characters/nishinoya.svg',
		accent: '#f97316',
		soft: '#ffc38a',
		quote: 'Nothing hits the floor on my watch.',
		voice: 'am_puck',
		stats: [
			{label: 'REACTION', value: 99},
			{label: 'RECEIVE', value: 98},
			{label: 'SPIRIT', value: 100},
		],
	},
	tobio: {
		id: 'tobio',
		name: 'TOBIO',
		surname: 'KAGEYAMA',
		title: 'THE SETTER',
		number: '9',
		year: '1ST YEAR',
		role: 'SETTER',
		image: 'characters/Tobio Kageyama.svg',
		accent: '#4f8fff',
		soft: '#9dc0ff',
		quote: 'Give me one second. I will give you the perfect point.',
		voice: 'am_onyx',
		stats: [
			{label: 'CONTROL', value: 99},
			{label: 'VISION', value: 96},
			{label: 'SERVE', value: 95},
		],
	},
	shoyo: {
		id: 'shoyo',
		name: 'SHOYO',
		surname: 'HINATA',
		title: 'THE DECOY',
		number: '10',
		year: '1ST YEAR',
		role: 'MIDDLE BLOCKER',
		image: 'characters/shoyo.svg',
		accent: '#ff6a00',
		soft: '#ffb066',
		quote: 'The ball is up. The moment is now.',
		voice: 'am_liam',
		stats: [
			{label: 'JUMP', value: 100},
			{label: 'SPEED', value: 97},
			{label: 'STAMINA', value: 99},
		],
	},
	tsukishima: {
		id: 'tsukishima',
		name: 'KEI',
		surname: 'TSUKISHIMA',
		title: 'THE BLOCKER',
		number: '11',
		year: '1ST YEAR',
		role: 'MIDDLE BLOCKER',
		image: 'characters/Tsukishima.svg',
		accent: '#eab308',
		soft: '#fef08a',
		quote: 'Read the set. Close the angle. Shut it down.',
		voice: 'bm_george',
		stats: [
			{label: 'REACH', value: 98},
			{label: 'READ', value: 97},
			{label: 'CALM', value: 95},
		],
	},
};

export const PLAYER_LIST: Player[] = PLAYER_IDS.map((id) => PLAYERS[id]);

export const getPlayer = (id: PlayerId): Player => PLAYERS[id];

export const getPlayerByVoice = (voiceId: string): Player =>
	PLAYER_LIST.find((player) => player.voice === voiceId) ?? PLAYERS.shoyo;
