export const expenseBn = {
	nav: {
		voice: 'voice',
		expense: 'expense'
	},
	placeholder: {
		heading: 'খরচের হিসাব',
		bodyLabel: 'আজকের খরচ',
		note: 'খরচ যোগ ও হিসাব রাখার সুবিধা শীঘ্রই আসছে।'
	}
} as const;

export const MONTHS_BN = [
	'জানুয়ারি',
	'ফেব্রুয়ারি',
	'মার্চ',
	'এপ্রিল',
	'মে',
	'জুন',
	'জুলাই',
	'আগস্ট',
	'সেপ্টেম্বর',
	'অক্টোবর',
	'নভেম্বর',
	'ডিসেম্বর'
] as const;

export const BUCKET_LABELS = {
	needs: 'প্রয়োজন',
	savings: 'সঞ্চয়',
	wants: 'শখ'
} as const;

export const CATEGORY_LABELS = {
	cat_rent: 'বাসা ভাড়া',
	cat_electricity: 'বিদ্যুৎ বিল',
	cat_wifi: 'ওয়াইফাই বিল',
	cat_mobile_data: 'মোবাইল ডাটা',
	cat_transport: 'যাতায়াত',
	cat_food: 'খাবার',
	cat_study: 'পড়াশোনা',
	cat_wants: 'শখ'
} as const;

export const ACCOUNT_LABELS = {
	acc_cash: 'নগদ',
	acc_bkash: 'bKash/Nagad',
	acc_bank: 'ব্যাংক',
	acc_savings: 'সঞ্চয়ের ঘর'
} as const;

export const ERROR_MESSAGES = {
	missing_idempotency_key: 'অনুরোধ অসম্পূর্ণ — আবার চেষ্টা করুন',
	negative_amount: 'টাকার পরিমাণ ধনাত্মক হতে হবে',
	account_not_found: 'অ্যাকাউন্ট পাওয়া যায়নি',
	invalid_occurred_at: 'তারিখ বা সময় সঠিক নয়',
	transfers_not_supported: 'ট্রান্সফার এখনো যুক্ত হয়নি',
	queue_full: 'একটু পরে আবার চেষ্টা করুন',
	internal_error: 'কিছু একটা সমস্যা হয়েছে',
	network: 'সার্ভারের সাথে যুক্ত হওয়া যায়নি',
	unknown: 'অজানা সমস্যা — আবার চেষ্টা করুন'
} as const;

export const RELATIVE_TIME_TEMPLATES = {
	today: 'আজ',
	yesterday: 'গতকাল',
	daysAgo: '{n} দিন আগে',
	thisWeek: 'এই সপ্তাহে',
	thisMonth: 'এই মাসে'
} as const;
