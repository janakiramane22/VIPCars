import type { InternalNote, RequestInsights } from "./common";

export type FinanceEligibilityStatus =
	| "Pending Review"
	| "Eligible"
	| "Not Eligible";

export interface FinanceActivityEntry {
	id: string;
	action: string;
	actorName?: string;
	timestamp?: string;
	note?: string;
}

export interface FinanceInsights extends RequestInsights {
	duplicateWarning?: {
		isPossibleDuplicate?: boolean;
		earlierRequestId: string;
		earlierSubmittedAt?: string;
	};
	vehicleInsights?: {
		isMultipleForVehicle?: boolean;
		label?: string;
		selectedCarId?: string;
		totalRequests?: number;
		relatedRequests: Array<{
			id: string;
			eligibilityStatus: string;
			customerName: string;
			phone?: string;
			submittedAt?: string;
		}>;
	};
}

export interface FinanceEnquiryRecord {
	id: string;
	customerId?: string;
	customerName: string;
	phone: string;
	email?: string;
	normalizedMobile?: string;
	financeType?: string;
	selectedCarId?: string;
	vehicleId?: string;
	carLabel?: string;
	vehiclePrice?: string;
	requestedLoanAmount?: string;
	downPayment?: string;
	tenureMonths?: string;
	interestRate?: string;
	estimatedEmi?: number | null;
	employmentType?: string;
	incomeRange?: string;
	message?: string;
	eligibilityStatus: FinanceEligibilityStatus;
	status?: string;
	contactStatus?: string;
	consent?: {
		accepted?: boolean;
		acceptedAt?: string;
	};
	internalNotes?: InternalNote[] | string;
	internalNotesList?: InternalNote[];
	latestNoteSummary?: InternalNote & {
		activeFollowUp?: { noteId?: string; followUpState?: string };
	};
	activityHistory?: FinanceActivityEntry[];
	insights?: FinanceInsights;
	submittedAt?: string;
	createdAt?: string;
	updatedAt?: string;
}

export interface FinanceSummaryCounts {
	total: number | null;
	pendingReview: number | null;
	eligible: number | null;
	notEligible: number | null;
}
