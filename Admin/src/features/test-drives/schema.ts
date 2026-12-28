import { getTodayIsoDate } from "../../utils/validation";
import type { TestDriveStatus } from "./types";

export interface TestDriveSchedulingValues {
	status: TestDriveStatus | string;
	confirmedDate: string;
	confirmedTime: string;
	assignedStaffId: string;
	followUpDate: string;
	rescheduleReason: string;
	cancellationReason: string;
	internalNotes: string;
}

export type TestDriveSchedulingErrors = Partial<
	Record<keyof TestDriveSchedulingValues, string>
>;

export function validateTestDriveScheduling(
	values: TestDriveSchedulingValues,
): {
	valid: boolean;
	errors: TestDriveSchedulingErrors;
} {
	const errors: TestDriveSchedulingErrors = {};
	const today = getTodayIsoDate();
	const confirmedDate = String(values.confirmedDate ?? "").trim();
	const confirmedTime = String(values.confirmedTime ?? "").trim();
	const rescheduleReason = String(values.rescheduleReason ?? "").trim();
	const cancellationReason = String(values.cancellationReason ?? "").trim();
	const internalNotes = String(values.internalNotes ?? "").trim();

	if (confirmedDate && confirmedDate < today) {
		errors.confirmedDate = "Confirmed date cannot be earlier than today.";
	}

	if (values.status === "Scheduled") {
		if (!confirmedDate) {
			errors.confirmedDate = "Confirmed date is required when scheduling.";
		}
		if (!confirmedTime) {
			errors.confirmedTime = "Confirmed time is required when scheduling.";
		}
	}

	if (values.status === "Reschedule Requested") {
		if (!rescheduleReason) {
			errors.rescheduleReason =
				"Reschedule reason is required when rescheduling.";
		}
	}

	if (values.status === "Cancelled") {
		if (!cancellationReason) {
			errors.cancellationReason =
				"Cancellation reason is required when cancelling.";
		}
	}

	if (rescheduleReason.length > 500) {
		errors.rescheduleReason =
			"Reschedule reason cannot exceed 500 characters.";
	}
	if (cancellationReason.length > 500) {
		errors.cancellationReason =
			"Cancellation reason cannot exceed 500 characters.";
	}
	if (internalNotes.length > 1000) {
		errors.internalNotes = "Internal notes cannot exceed 1000 characters.";
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}
