import type { EnquiryActivityEntry } from "../enquiries/utils/formatters";

export type TestDriveStatus =
	| "New"
	| "Contacted"
	| "Scheduling"
	| "Scheduled"
	| "Reschedule Requested"
	| "Completed"
	| "Cancelled"
	| "No Show";

export interface TestDriveFilters {
	search: string;
	status: string;
	brand: string;
	date: string;
	assignedStaff: string;
}

export interface TestDriveRecord {
	id: string;
	customerName: string;
	contactNumber: string;
	email?: string;
	preferredContactMethod: string;
	vehicleId: string;
	vehicleName: string;
	vehicleBrand: string;
	vehicleYear: number | string;
	vehicleAvailabilityStatus?: string;
	preferredDate: string;
	preferredTime: string;
	confirmedDate?: string;
	confirmedTime?: string;
	status: TestDriveStatus;
	assignedStaffId?: string;
	assignedStaffName?: string;
	assignedManagerName?: string;
	followUpDate?: string;
	rescheduleReason?: string;
	cancellationReason?: string;
	internalNotes?: string;
	activityHistory: EnquiryActivityEntry[];
}

export const DEFAULT_TEST_DRIVE_FILTERS: TestDriveFilters = {
	search: "",
	status: "All",
	brand: "All",
	date: "",
	assignedStaff: "All",
};

export const TEST_DRIVE_STATUS_OPTIONS: TestDriveStatus[] = [
	"New",
	"Contacted",
	"Scheduling",
	"Scheduled",
	"Reschedule Requested",
	"Completed",
	"Cancelled",
	"No Show",
];
