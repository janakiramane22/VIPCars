export type BadgeVariant = "neutral" | "primary" | "accent" | "success" | "error";

export interface SelectOption<T extends string | number = string> {
	value: T;
	label: string;
	disabled?: boolean;
}

export interface PaginationMeta {
	total: number;
	page: number;
	totalPages: number;
	limit?: number;
}

export interface InternalNote {
	id: string;
	note: string;
	activityType?: string;
	followUpDate?: string | null;
	followUpState?: string | null;
	createdByName?: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface CustomerProfileSummary {
	customerId: string;
	primaryName: string;
	normalizedMobile: string;
	observedNames: string[];
	hasNameMismatch: boolean;
	isRepeatCustomer: boolean;
	totalEnquiries: number;
	sellCount?: number;
	financeCount?: number;
	latestEnquiryAt?: string;
	firstEnquiryAt?: string;
	lastEnquiryAt?: string;
	createdAt?: string;
}

export interface CustomerTimelineItem {
	id: string;
	module: string;
	requestType?: string;
	vehicleLabel?: string;
	customerNameUsed?: string;
	isSanitized?: boolean;
	title: string;
	status: string;
	submittedAt: string;
	to: string;
}

export interface RequestInsights {
	customerProfile?: CustomerProfileSummary;
	combinedCustomerHistory?: CustomerTimelineItem[];
	duplicateCount?: number;
	isRepeatCustomer?: boolean;
	hasNameMismatch?: boolean;
}
