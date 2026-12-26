export const expenseBn = {
	nav: {
		voice: 'voice',
		expense: 'expense'
	},
	placeholder: {
		heading: 'খরচের হিসাব',
		bodyLabel: 'আজকের খরচ',
		note: 'খরচ যোগ ও হিসাব রাখার সুবিধা শীঘ্রই আসছে।'
	},
	health: {
		disconnected: 'সার্ভার সংযুক্ত নয়',
		retry: 'আবার চেষ্টা করুন',
		checking: 'চেষ্টা চলছে…'
	},
	accounts: {
		spendingTitle: 'হাতে খরচ',
		savingsTitle: 'সঞ্চয়ের ঘর',
		loading: 'অ্যাকাউন্ট লোড হচ্ছে…',
		empty: 'কোনো অ্যাকাউন্ট পাওয়া যায়নি',
		retry: 'আবার চেষ্টা করুন'
	},
	transactionForm: {
		amountLabel: 'টাকার পরিমাণ',
		amountPlaceholder: '৩০',
		submit: 'যোগ করুন',
		submitting: 'যোগ হচ্ছে…',
		retry: 'আবার চেষ্টা করুন',
		success: 'যোগ হয়েছে'
	},
	quickAdd: {
		heading: 'দ্রুত যোগ করুন',
		presets: {
			bus: 'বাস ভাড়া',
			tea: 'চা',
			biryani: 'বিরিয়ানি',
			shop: 'দোকান'
		}
	},
	customAdd: {
		open: 'কাস্টম যোগ করুন',
		heading: 'কাস্টম যোগ করুন',
		accountLabel: 'অ্যাকাউন্ট',
		categoryLabel: 'ক্যাটাগরি',
		categoryNone: 'কোনো ক্যাটাগরি নেই',
		kindLabel: 'ধরন',
		kindExpense: 'খরচ',
		kindIncome: 'আয়',
		occurredAtLabel: 'তারিখ ও সময়',
		noteLabel: 'নোট',
		notePlaceholder: 'ঐচ্ছিক',
		cancel: 'বাতিল'
	},
	totalHero: {
		label: 'মোট টাকা',
		setButton: 'মোট টাকা সেট করুন',
		submit: 'সেট করুন',
		submitting: 'সেট হচ্ছে…',
		cancel: 'বাতিল',
		alreadyCorrect: 'ব্যালেন্স আগে থেকেই সঠিক আছে',
		success: 'সেট হয়েছে',
		startingBalanceNote: 'শুরুর ব্যালেন্স',
		adjustmentNote: 'ব্যালেন্স সমন্বয়'
	},
	ledger: {
		heading: 'লেনদেন',
		loading: 'লোড হচ্ছে...',
		empty: 'এখনো কোনো লেনদেন নেই — উপরে যোগ করুন',
		retry: 'আবার চেষ্টা করুন',
		voided: 'বাতিল',
		incomeFallback: 'আয়',
		expenseFallback: 'খরচ'
	},
	toast: {
		dismiss: 'বন্ধ করুন'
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
