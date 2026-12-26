import { MONTHS_BN, RELATIVE_TIME_TEMPLATES } from '#lib/i18n/expense.bn.ts';

const BENGALI_DIGITS = '০১২৩৪৫৬৭৮৯';
const DAY_MS = 86_400_000;

export function toBengaliNumerals(value: number | string): string {
	return String(value).replace(/[0-9]/g, (digit) => BENGALI_DIGITS[Number(digit)]);
}

export function formatTaka(minor: number, opts?: { showSign?: boolean }): string {
	if (!Number.isFinite(minor)) return '৳০';

	const roundedMinor = Math.round(minor);
	const absoluteMinor = Math.abs(roundedMinor);
	const taka = Math.floor(absoluteMinor / 100);
	const paisa = absoluteMinor % 100;
	const groupedTaka = String(taka).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	const amount =
		paisa === 0
			? toBengaliNumerals(groupedTaka)
			: `${toBengaliNumerals(groupedTaka)}.${toBengaliNumerals(String(paisa).padStart(2, '0'))}`;
	const sign = roundedMinor < 0 ? '-' : opts?.showSign && roundedMinor > 0 ? '+' : '';

	return `${sign}৳${amount}`;
}

export function parseTakaToMinor(value: string): number | null {
	const normalized = value
		.trim()
		.replace(/[০-৯]/g, (digit) => String(BENGALI_DIGITS.indexOf(digit)))
		.replace(/[৳,\s]/g, '');

	if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;

	const [takaPart, paisaPart = ''] = normalized.split('.');
	const taka = Number(takaPart);
	const paisa = Number(paisaPart.padEnd(2, '0'));
	const minor = taka * 100 + paisa;

	if (!Number.isSafeInteger(minor) || minor <= 0) return null;
	return minor;
}

function localDayNumber(date: Date): number {
	return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS;
}

export function formatBengaliDate(iso: string): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return '';

	const day = toBengaliNumerals(date.getDate());
	const month = MONTHS_BN[date.getMonth()];
	const year = toBengaliNumerals(date.getFullYear());

	return `${day} ${month} ${year}`;
}

export function formatBengaliMonthYear(date: Date): string {
	if (Number.isNaN(date.getTime())) return '';

	const month = MONTHS_BN[date.getMonth()];
	const year = toBengaliNumerals(date.getFullYear());

	return `${month} ${year}`;
}

export function formatRelative(iso: string, now: Date = new Date()): string {
	const date = new Date(iso);
	if (Number.isNaN(date.getTime()) || Number.isNaN(now.getTime())) return '';

	const diffDays = localDayNumber(now) - localDayNumber(date);

	if (diffDays === 0) return RELATIVE_TIME_TEMPLATES.today;
	if (diffDays === 1) return RELATIVE_TIME_TEMPLATES.yesterday;
	if (diffDays >= 2 && diffDays <= 6) {
		return RELATIVE_TIME_TEMPLATES.daysAgo.replace('{n}', toBengaliNumerals(diffDays));
	}
	if (diffDays >= 7 && diffDays <= 13) return RELATIVE_TIME_TEMPLATES.thisWeek;
	if (diffDays >= 14 && diffDays <= 30) return RELATIVE_TIME_TEMPLATES.thisMonth;
	return formatBengaliDate(iso);
}
