import { EXPENSE_API_BASE } from '#lib/config.ts';
import { ERROR_MESSAGES } from '#lib/i18n/expense.bn.ts';

export type HealthResponse = {
	status: string;
	db: boolean;
	transaction_count: number;
};

export type ExpenseAccount = {
	id: string;
	name: string;
	type: string;
	is_savings: boolean;
	balance_minor: number;
};

export type TransactionKind = 'expense' | 'income' | 'transfer';

export type CreateTransactionPayload = {
	amount_minor: number;
	account_id: string;
	category_id?: string | null;
	kind: TransactionKind;
	occurred_at: string;
	note?: string | null;
};

export type ExpenseTransaction = {
	id: string;
	account_id: string;
	category_id: string | null;
	amount_minor: number;
	kind: TransactionKind;
	occurred_at: string;
	note: string | null;
	idempotency_key: string;
	transfer_group_id: string | null;
	voided_at: string | null;
	voided_reason: string | null;
	created_at: string;
};

export type LedgerTransaction = {
	id: string;
	account_id: string;
	category_id: string | null;
	amount_minor: number;
	kind: TransactionKind;
	occurred_at: string;
	note: string | null;
	voided_at: string | null;
	created_at: string;
};

type ExpenseErrorPayload = {
	error?: {
		code?: unknown;
	};
};

export class ExpenseApiError extends Error {
	readonly code: string;
	readonly status: number | null;

	constructor(code: string, status: number | null = null) {
		super(errorMessageForCode(code));
		this.name = 'ExpenseApiError';
		this.code = code;
		this.status = status;
	}
}

export function errorMessageForCode(code: string | null | undefined): string {
	if (code && Object.prototype.hasOwnProperty.call(ERROR_MESSAGES, code)) {
		return ERROR_MESSAGES[code as keyof typeof ERROR_MESSAGES];
	}
	return ERROR_MESSAGES.unknown;
}

export function errorMessage(error: unknown): string {
	if (error instanceof ExpenseApiError) {
		return errorMessageForCode(error.code);
	}
	return ERROR_MESSAGES.unknown;
}

async function readErrorCode(response: Response): Promise<string | null> {
	try {
		const payload = (await response.json()) as ExpenseErrorPayload;
		return typeof payload?.error?.code === 'string' ? payload.error.code : null;
	} catch {
		return null;
	}
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
	let response: Response;
	const headers = new Headers(init.headers);
	headers.set('Accept', 'application/json');

	try {
		response = await fetch(`${EXPENSE_API_BASE}${path}`, {
			...init,
			headers
		});
	} catch {
		throw new ExpenseApiError('network');
	}

	if (!response.ok) {
		const code = await readErrorCode(response);
		throw new ExpenseApiError(
			code ?? (response.status >= 500 ? 'internal_error' : 'unknown'),
			response.status
		);
	}

	try {
		return (await response.json()) as T;
	} catch {
		throw new ExpenseApiError('unknown', response.status);
	}
}

export function fetchHealth(): Promise<HealthResponse> {
	return requestJson<HealthResponse>('/health');
}

export function fetchAccounts(): Promise<ExpenseAccount[]> {
	return requestJson<ExpenseAccount[]>('/accounts');
}

export function fetchTransactions(): Promise<LedgerTransaction[]> {
	return requestJson<LedgerTransaction[]>('/transactions');
}

export function createTransaction(
	idempotencyKey: string,
	payload: CreateTransactionPayload
): Promise<ExpenseTransaction> {
	return requestJson<ExpenseTransaction>('/transactions', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Idempotency-Key': idempotencyKey
		},
		body: JSON.stringify(payload)
	});
}
