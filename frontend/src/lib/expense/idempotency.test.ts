import { describe, expect, it } from 'vitest';
import { createIdempotencyKey } from '#lib/expense/idempotency.ts';

describe('createIdempotencyKey', () => {
	it('prefixes unique UUID keys for quick-add, custom, and balance submissions', () => {
		const first = createIdempotencyKey('qk');
		const second = createIdempotencyKey('qk');
		const custom = createIdempotencyKey('custom');
		const balance = createIdempotencyKey('bl');

		expect(first).toMatch(/^qk-[0-9a-f-]{36}$/);
		expect(second).toMatch(/^qk-[0-9a-f-]{36}$/);
		expect(first).not.toBe(second);
		expect(custom).toMatch(/^custom-[0-9a-f-]{36}$/);
		expect(balance).toMatch(/^bl-[0-9a-f-]{36}$/);
	});
});
