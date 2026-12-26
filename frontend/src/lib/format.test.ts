import { describe, expect, it } from 'vitest';
import {
	ACCOUNT_LABELS,
	BUCKET_LABELS,
	CATEGORY_LABELS,
	ERROR_MESSAGES,
	MONTHS_BN,
	RELATIVE_TIME_TEMPLATES
} from '#lib/i18n/expense.bn.ts';
import {
	formatBengaliDate,
	formatBengaliMonthYear,
	formatRelative,
	formatTaka,
	parseTakaToMinor,
	toBengaliNumerals
} from '#lib/format.ts';

describe('toBengaliNumerals', () => {
	it('converts digits and leaves other characters unchanged', () => {
		expect(toBengaliNumerals(1500)).toBe('১৫০০');
		expect(toBengaliNumerals('3.5')).toBe('৩.৫');
		expect(toBengaliNumerals('-৳1,250')).toBe('-৳১,২৫০');
	});
});

describe('formatTaka', () => {
	it('formats whole taka with grouping and Bengali numerals', () => {
		expect(formatTaka(1500)).toBe('৳১৫');
		expect(formatTaka(150000)).toBe('৳১,৫০০');
		expect(formatTaka(0)).toBe('৳০');
	});

	it('places signs before the taka symbol', () => {
		expect(formatTaka(-5000)).toBe('-৳৫০');
		expect(formatTaka(5000, { showSign: true })).toBe('+৳৫০');
		expect(formatTaka(-5000, { showSign: true })).toBe('-৳৫০');
		expect(formatTaka(0, { showSign: true })).toBe('৳০');
	});

	it('shows paisa only when needed', () => {
		expect(formatTaka(1550)).toBe('৳১৫.৫০');
		expect(formatTaka(1555)).toBe('৳১৫.৫৫');
		expect(formatTaka(50)).toBe('৳০.৫০');
	});
});

describe('parseTakaToMinor', () => {
	it('parses taka and paisa with ASCII or Bengali numerals', () => {
		expect(parseTakaToMinor('30')).toBe(3000);
		expect(parseTakaToMinor('৩০.৫০')).toBe(3050);
		expect(parseTakaToMinor('৳1,200')).toBe(120000);
	});

	it('rejects negative, zero, and invalid amounts', () => {
		expect(parseTakaToMinor('-5')).toBeNull();
		expect(parseTakaToMinor('0')).toBeNull();
		expect(parseTakaToMinor('abc')).toBeNull();
	});
});

describe('formatBengaliDate', () => {
	it('formats a date with Bengali numerals and month name', () => {
		expect(formatBengaliDate('2026-12-25T10:00:00Z')).toBe('২৫ ডিসেম্বর ২০২৬');
		expect(formatBengaliDate('2026-01-01T10:00:00Z')).toBe('১ জানুয়ারি ২০২৬');
	});

	it('formats a Bengali month and year', () => {
		expect(formatBengaliMonthYear(new Date('2026-12-25T10:00:00Z'))).toBe('ডিসেম্বর ২০২৬');
	});
});

describe('formatRelative', () => {
	const now = new Date('2026-12-25T12:00:00Z');

	it('uses today for the same day', () => {
		expect(formatRelative(now.toISOString(), now)).toBe('আজ');
		expect(formatRelative(new Date().toISOString())).toBe('আজ');
	});

	it('uses yesterday and days ago for recent dates', () => {
		expect(formatRelative('2026-12-24T12:00:00Z', now)).toBe('গতকাল');
		expect(formatRelative('2026-12-20T12:00:00Z', now)).toBe('৫ দিন আগে');
	});

	it('uses week and month labels before falling back to a date', () => {
		expect(formatRelative('2026-12-15T12:00:00Z', now)).toBe('এই সপ্তাহে');
		expect(formatRelative('2026-12-05T12:00:00Z', now)).toBe('এই মাসে');
		expect(formatRelative('2026-10-01T12:00:00Z', now)).toBe('১ অক্টোবর ২০২৬');
	});
});

describe('expense i18n map', () => {
	it('contains all months, buckets, categories, accounts, errors, and relative templates', () => {
		expect(MONTHS_BN).toHaveLength(12);
		expect(BUCKET_LABELS).toEqual({ needs: 'প্রয়োজন', savings: 'সঞ্চয়', wants: 'শখ' });
		expect(Object.keys(CATEGORY_LABELS)).toHaveLength(8);
		expect(ACCOUNT_LABELS.acc_bkash).toBe('bKash/Nagad');
		expect(Object.keys(ERROR_MESSAGES)).toHaveLength(9);
		expect(RELATIVE_TIME_TEMPLATES.daysAgo).toBe('{n} দিন আগে');
	});
});
