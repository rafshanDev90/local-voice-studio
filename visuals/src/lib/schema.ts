import {z} from 'zod';
import {PLAYER_IDS} from '../theme/roster';
import {TEMPLATE_IDS} from './template-config';

const slugSchema = z
	.string()
	.min(1)
	.regex(
		/^[a-z0-9]+(?:-[a-z0-9]+)*$/,
		'Use lowercase letters, numbers, and single hyphens',
	);

const hexColorSchema = z
	.string()
	.regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex color like #ff6a00');

export const SCENE_TYPES = ['hook', 'waveform', 'character', 'end'] as const;

export type SceneType = (typeof SCENE_TYPES)[number];

const captionCueSchema = z
	.object({
		start: z.number().min(0),
		end: z.number().positive(),
		text: z.string().min(1),
		emphasis: z.string().min(1).optional(),
	})
	.refine((cue) => cue.end > cue.start, {
		message: 'Caption end must be greater than start',
		path: ['end'],
	});

const sceneSchema = z
	.object({
		type: z.enum(SCENE_TYPES),
		start: z.number().min(0),
		end: z.number().positive(),
		kicker: z.string().min(1).optional(),
		title: z.string().min(1),
		subtitle: z.string().min(1).optional(),
	})
	.refine((scene) => scene.end > scene.start, {
		message: 'Scene end must be greater than start',
		path: ['end'],
	});

const audioSchema = z.object({
	src: z
		.string()
		.regex(
			/^projects\/[a-z0-9-]+\/[A-Za-z0-9._-]+\.(wav|mp3)$/,
			'Audio must live under projects/<slug>/ and be a WAV or MP3',
		),
	voiceId: z.string().min(1),
	voiceName: z.string().min(1),
	voiceDescription: z.string().optional(),
	language: z.string().min(1),
	accent: z.string().min(1),
	gender: z.string().min(1),
	speed: z.number().positive().max(4),
	source: z.enum(['voice-forge-output', 'imported']),
	originalFile: z.string().min(1).optional(),
	text: z.string().min(1),
	durationInSeconds: z.number().positive(),
	sampleRate: z.number().int().positive(),
	channels: z.number().int().positive(),
	bitsPerSample: z.number().int().positive().optional(),
	sha256: z.string().regex(/^[a-f0-9]{64}$/),
});

const contentSchema = z.object({
	brand: z.string().min(1),
	eyebrow: z.string().min(1),
	series: z.string().min(1),
	handle: z.string().min(1),
	cta: z.string().min(1),
	footer: z.string().min(1).optional(),
});

const timingSchema = z.object({
	tailSeconds: z.number().min(0).max(5),
});

const projectShapeSchema = z.object({
	version: z.literal(1),
	slug: slugSchema,
	title: z.string().min(1),
	template: z.enum(TEMPLATE_IDS),
	fps: z.number().int().min(24).max(60),
	playerId: z.enum(PLAYER_IDS),
	accent: hexColorSchema.optional(),
	audio: audioSchema,
	content: contentSchema,
	timing: timingSchema,
	scenes: z.array(sceneSchema).min(1),
	captions: z.array(captionCueSchema).min(1),
});

export type CaptionCue = z.infer<typeof captionCueSchema>;
export type ProjectScene = z.infer<typeof sceneSchema>;
export type ProjectAudio = z.infer<typeof audioSchema>;
export type ProjectManifest = z.infer<typeof projectShapeSchema>;

const EPSILON = 0.051;

/**
 * Validates shape plus semantic timing rules. Import and registry scripts call
 * this so broken manifests fail with readable errors before Studio or render.
 */
export const validateProjectManifest = (input: unknown): ProjectManifest => {
	const project = projectShapeSchema.parse(input);
	const errors: string[] = [];
	const totalSeconds =
		project.audio.durationInSeconds + project.timing.tailSeconds;

	if (!project.audio.src.startsWith(`projects/${project.slug}/`)) {
		errors.push(
			`audio.src must live under projects/${project.slug}/ (got ${project.audio.src})`,
		);
	}

	if (project.scenes[0].start > EPSILON) {
		errors.push('The first scene must start at 0 seconds');
	}

	project.scenes.forEach((scene, index) => {
		if (scene.start < -EPSILON) {
			errors.push(`Scene ${index + 1} starts before 0`);
		}
		if (index > 0) {
			const previous = project.scenes[index - 1];
			if (scene.start < previous.end - EPSILON) {
				errors.push(
					`Scene ${index + 1} overlaps scene ${index} (${scene.start}s < ${previous.end}s)`,
				);
			}
		}
		if (scene.end > totalSeconds + EPSILON) {
			errors.push(
				`Scene ${index + 1} ends after the video (${scene.end}s > ${totalSeconds.toFixed(3)}s)`,
			);
		}
	});

	const lastScene = project.scenes[project.scenes.length - 1];
	if (lastScene.end < totalSeconds - EPSILON) {
		errors.push(
			`Scenes must cover the full video: last scene ends at ${lastScene.end}s, expected ${totalSeconds.toFixed(3)}s`,
		);
	}

	project.captions.forEach((cue, index) => {
		if (cue.start < -EPSILON) {
			errors.push(`Caption ${index + 1} starts before 0`);
		}
		if (cue.end > project.audio.durationInSeconds + EPSILON) {
			errors.push(
				`Caption ${index + 1} ends after the voice audio (${cue.end}s > ${project.audio.durationInSeconds}s)`,
			);
		}
		if (index > 0) {
			const previous = project.captions[index - 1];
			if (cue.start < previous.end - EPSILON) {
				errors.push(
					`Caption ${index + 1} overlaps caption ${index} (${cue.start}s < ${previous.end}s)`,
				);
			}
		}
	});

	if (errors.length > 0) {
		throw new Error(`Invalid project manifest:\n- ${errors.join('\n- ')}`);
	}

	return project;
};
