export type ApiRequestStatus =
	| "unconfigured"
	| "idle"
	| "loading"
	| "success"
	| "error";

export interface ApiErrorShape {
	message: string;
	status: number;
	code?: string;
}

export interface ListResponse<TItem, TSummary = Record<string, number>> {
	items: TItem[];
	summary?: TSummary;
	pagination?: {
		total: number;
		page: number;
		totalPages: number;
	};
}
