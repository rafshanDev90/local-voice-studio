export function createIdempotencyKey(prefix: 'qk' | 'custom'): string {
	return `${prefix}-${crypto.randomUUID()}`;
}
