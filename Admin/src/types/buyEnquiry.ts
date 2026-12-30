import type { InternalNote, RequestInsights } from "./common";
import type { VehicleAvailability } from "./vehicle";

export type BuyRequestStatus = "Pending" | "Contacted" | "Interested" | "Closed";

export interface BuyEnquiryRecord {
	id: string;
	customerId?: string;
	customerName: string;
	mobileNumber?: string;
	phone?: string;
	normalizedMobile?: string;
	customerComment?: string;
	vehicleId: string;
	vehicleLabel?: string;
	vehicleYear?: number;
	vehicleVariant?: string;
	vehicleAvailability?: VehicleAvailability;
	vehiclePriceSnapshot?: number;
	vehicleImageUrl?: string;
	status: BuyRequestStatus;
	financeRequired?: boolean | null;
	source?: string;
	consentAccepted?: boolean;
	consentVersion?: string;
	hasNameMismatch?: boolean;
	assignedStaffName?: string;
	submittedAt?: string;
	createdAt?: string;
	updatedAt?: string;
	internalNotes?: InternalNote[];
	insights?: RequestInsights;
}

export interface BuyRequestSummary {
	total: number | null;
	pending: number | null;
	contacted: number | null;
	interested: number | null;
	closed: number | null;
}
