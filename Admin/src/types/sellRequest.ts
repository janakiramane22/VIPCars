import type { InternalNote, RequestInsights } from "./common";

export type SellRequestStatus =
	| "Pending"
	| "Enquiry"
	| "Verified"
	| "Rejected"
	| "Vehicle Added"
	| "Converted to Inventory";

export interface SellRequestCustomer {
	name: string;
	phone: string;
	whatsappNumber?: string;
	email?: string;
	contactMethod?: string;
	city?: string;
	notes?: string;
}

export interface SellRequestVehicle {
	category?: string;
	year?: string | number;
	brand?: string;
	model?: string;
	variant?: string;
	bodyType?: string;
	km?: number | null;
	fuel?: string;
	transmission?: string;
	condition?: string;
	expectedPrice?: string | number;
	photoCount?: number;
}

export interface SellRequestConsent {
	accepted?: boolean;
	consentType?: string;
	consentVersion?: string;
	consentText?: string;
	timestamp?: string;
	status?: string;
	version?: string;
}

export interface SellRequestPhoto {
	id?: string;
	name?: string;
	url: string;
}

export interface SellRequestRecord {
	id: string;
	type?: string;
	status: SellRequestStatus;
	customerId?: string;
	customer: SellRequestCustomer;
	vehicle: SellRequestVehicle;
	conditionDisclosure?: string;
	consent?: SellRequestConsent;
	photoUploadStatus?: string;
	photos?: SellRequestPhoto[];
	followUpNotes?: string;
	rejectionReason?: string;
	linkedVehicleId?: string | null;
	submittedAt?: string;
	createdAt?: string;
	updatedAt?: string;
	internalNotes?: InternalNote[];
	insights?: RequestInsights;
}
