export type IdempotencyPrefix = 'qk' | 'custom' | 'bl';

export function createIdempotencyKey(prefix: IdempotencyPrefix): string {
	return `${prefix}-${crypto.randomUUID()}`;
}
