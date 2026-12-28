import type { BadgeVariant } from "../../../types/common";
import type { TestDriveFilters, TestDriveRecord } from "../types";

export function getTestDriveStatusBadgeVariant(status: string): BadgeVariant {
	switch (status) {
		case "New":
			return "accent";
		case "Scheduled":
		case "Completed":
			return "success";
		case "Cancelled":
		case "No Show":
			return "error";
		case "Scheduling":
		case "Reschedule Requested":
			return "primary";
		case "Contacted":
		default:
			return "neutral";
	}
}

export function filterTestDrives(
	records: TestDriveRecord[],
	filters: TestDriveFilters,
): TestDriveRecord[] {
	const query = filters.search.trim().toLowerCase();
	return records.filter((item) => {
		if (query) {
			const matchesQuery =
				item.customerName.toLowerCase().includes(query) ||
				item.contactNumber.toLowerCase().includes(query) ||
				item.id.toLowerCase().includes(query) ||
				item.vehicleId.toLowerCase().includes(query);
			if (!matchesQuery) return false;
		}
		if (filters.status !== "All" && item.status !== filters.status) {
			return false;
		}
		if (filters.brand !== "All" && item.vehicleBrand !== filters.brand) {
			return false;
		}
		if (filters.date) {
			const matchesDate =
				item.preferredDate === filters.date || item.confirmedDate === filters.date;
			if (!matchesDate) return false;
		}
		if (
			filters.assignedStaff !== "All" &&
			item.assignedStaffName !== filters.assignedStaff
		) {
			return false;
		}
		return true;
	});
}
