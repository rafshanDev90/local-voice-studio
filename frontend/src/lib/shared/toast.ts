import { writable } from 'svelte/store';

export type ToastTone = 'info' | 'success' | 'error';

export type ToastItem = {
	id: number;
	message: string;
	tone: ToastTone;
};

const store = writable<ToastItem[]>([]);
export const toasts = { subscribe: store.subscribe };

let nextId = 1;
const timers = new Map<number, ReturnType<typeof setTimeout>>();

export function dismissToast(id: number): void {
	const timer = timers.get(id);
	if (timer !== undefined) {
		clearTimeout(timer);
		timers.delete(id);
	}
	store.update((items) => items.filter((item) => item.id !== id));
}

export function showToast(
	message: string,
	options: { tone?: ToastTone; durationMs?: number } = {}
): number {
	const id = nextId++;
	const tone = options.tone ?? 'info';
	store.update((items) => [...items, { id, message, tone }]);

	const durationMs = options.durationMs ?? 4000;
	if (durationMs > 0) {
		timers.set(
			id,
			setTimeout(() => dismissToast(id), durationMs)
		);
	}

	return id;
}
