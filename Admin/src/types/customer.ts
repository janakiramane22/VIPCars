import type { CustomerProfileSummary, CustomerTimelineItem, PaginationMeta } from "./common";

export type { CustomerProfileSummary, CustomerTimelineItem };

export interface CustomerListSummary {
	totalCustomers: number;
	repeatCustomers: number;
	nameMismatches: number;
}

export interface CustomerListResponse {
	items: CustomerProfileSummary[];
	summary?: CustomerListSummary;
	pagination?: PaginationMeta;
}

export interface CustomerHistoryResponse {
	customer: CustomerProfileSummary;
	timeline: CustomerTimelineItem[];
}
