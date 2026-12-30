import type { BadgeVariant } from "../../../types/common";

const indianDateFormatter = new Intl.DateTimeFormat("en-IN", {
	day: "2-digit",
	month: "short",
	year: "numeric",
});

const queueDateFormatter = new Intl.DateTimeFormat("en-GB", {
	day: "2-digit",
	month: "2-digit",
	year: "numeric",
	timeZone: "Asia/Kolkata",
});

export function formatIndianDate(isoDate?: string | null): string {
	if (!isoDate) return "—";
	const parsed = new Date(isoDate);
	if (Number.isNaN(parsed.getTime())) {
		return "—";
	}
	return indianDateFormatter.format(parsed);
}

/**
 * Formats request queue submission dates as DD/MM/YYYY without mutating timestamps.
 * Date-only ISO strings (YYYY-MM-DD) are formatted directly to avoid UTC offset shifts.
 */
export function formatQueueDate(isoDate?: string | null): string {
	if (!isoDate) return "—";
	const trimmed = String(isoDate).trim();
	if (!trimmed) return "—";
	const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
	if (dateOnlyMatch) {
		const [, year, month, day] = dateOnlyMatch;
		const m = Number(month);
		const d = Number(day);
		if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
			return `${day}/${month}/${year}`;
		}
		return "—";
	}
	const parsed = new Date(trimmed);
	if (Number.isNaN(parsed.getTime())) {
		return "—";
	}
	return queueDateFormatter.format(parsed);
}

/**
 * Formats an existing phone string cleanly without inventing digits.
 */
export function formatPhoneDisplay(phone?: string | null): string {
	const trimmed = String(phone ?? "").trim();
	if (!trimmed) return "—";
	const digits = trimmed.replace(/\D/g, "");
	if (digits.length === 10) {
		return `${digits.slice(0, 5)} ${digits.slice(5)}`;
	}
	if (digits.length === 12 && digits.startsWith("91")) {
		return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
	}
	return trimmed;
}

export function formatTelHref(phone?: string | null): string | null {
	const cleaned = String(phone ?? "").replace(/[^\d+]/g, "");
	return cleaned ? `tel:${cleaned}` : null;
}

export function formatWhatsAppHref(phone?: string | null): string | null {
	const digits = String(phone ?? "").replace(/\D/g, "");
	if (!digits) return null;
	const normalized = digits.length === 10 ? `91${digits}` : digits;
	return `https://wa.me/${normalized}`;
}

function toFiniteNumber(value: unknown): number | null {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export interface EnquiryActivityEntry {
	id?: string;
	action?: string;
	actionSummary?: string;
	timestamp?: string;
	actorName?: string;
	note?: string;
	[key: string]: unknown;
}

export interface LegacyEnquiryRecord {
	id: string;
	customerName: string;
	contactNumber: string;
	whatsappNumber: string | null;
	email: string | null;
	preferredContactMethod: string;
	enquiryType: string;
	relatedVehicleName: string | null;
	relatedVehicleId: string | null;
	receivedAt: string | null;
	preferredTestDriveDate: string | null;
	preferredTestDriveTime: string | null;
	notes: string | null;
	status: string;
	priority: string;
	assignedStaffId: string;
	assignedStaffName: string | null;
	assignedManagerName: string | null;
	nextFollowUpDate: string;
	followUpNotes: string;
	activityHistory: Array<Record<string, unknown>>;
}

export function extractEnquiryCollection(payload: unknown): Record<string, unknown>[] {
	if (Array.isArray(payload)) return payload as Record<string, unknown>[];
	if (!payload || typeof payload !== "object") return [];
	const obj = payload as Record<string, unknown>;
	if (Array.isArray(obj.items)) return obj.items as Record<string, unknown>[];
	if (Array.isArray(obj.enquiries)) return obj.enquiries as Record<string, unknown>[];
	return [];
}

export function extractEnquirySummaryCounts(payload: unknown) {
	if (Array.isArray(payload)) {
		const list = payload as Array<{ status?: string }>;
		return {
			total: list.length,
			newCount: list.filter((e) => e.status === "New").length,
			inProgressCount: list.filter(
				(e) =>
					e.status === "In Progress" ||
					e.status === "Contacted" ||
					e.status === "Follow-up Required",
			).length,
			completedCount: list.filter((e) => e.status === "Completed").length,
		};
	}

	if (!payload || typeof payload !== "object") {
		return {
			total: null,
			newCount: null,
			inProgressCount: null,
			completedCount: null,
		};
	}

	const obj = payload as Record<string, unknown>;
	const summary = ((obj.summary ?? obj.counts) || {}) as Record<string, unknown>;
	const pagination = (obj.pagination || {}) as Record<string, unknown>;
	const meta = (obj.meta || {}) as Record<string, unknown>;

	const total =
		toFiniteNumber(summary.total) ??
		toFiniteNumber(summary.totalEnquiries) ??
		toFiniteNumber(obj.total) ??
		toFiniteNumber(obj.totalCount) ??
		toFiniteNumber(pagination.total) ??
		toFiniteNumber(meta.total) ??
		null;
	const newCount =
		toFiniteNumber(summary.new) ?? toFiniteNumber(summary.newCount) ?? null;
	const inProgressCount =
		toFiniteNumber(summary.inProgress) ??
		toFiniteNumber(summary.inProgressCount) ??
		null;
	const completedCount =
		toFiniteNumber(summary.completed) ??
		toFiniteNumber(summary.completedCount) ??
		null;

	return { total, newCount, inProgressCount, completedCount };
}

export function normalizeEnquiryRecord(raw: unknown): LegacyEnquiryRecord | null {
	if (!raw || typeof raw !== "object") return null;
	const obj = raw as Record<string, unknown>;
	const customer = (obj.customer && typeof obj.customer === "object"
		? obj.customer
		: {}) as Record<string, unknown>;

	return {
		id: String(obj.id ?? obj.enquiryId ?? ""),
		customerName: String(obj.customerName ?? customer.name ?? "—"),
		contactNumber: String(obj.contactNumber ?? obj.contact ?? customer.phone ?? ""),
		whatsappNumber:
			(obj.whatsappNumber as string | undefined) ??
			(customer.whatsappNumber as string | undefined) ??
			null,
		email:
			(obj.email as string | undefined) ??
			(customer.email as string | undefined) ??
			null,
		preferredContactMethod: String(
			obj.preferredContactMethod ?? customer.contactMethod ?? "Not supplied",
		),
		enquiryType: String(obj.enquiryType ?? obj.type ?? "General Enquiry"),
		relatedVehicleName:
			(obj.relatedVehicleName as string | undefined) ??
			(obj.vehicleName as string | undefined) ??
			null,
		relatedVehicleId:
			(obj.relatedVehicleId as string | undefined) ??
			(obj.vehicleId as string | undefined) ??
			null,
		receivedAt:
			(obj.receivedAt as string | undefined) ??
			(obj.createdAt as string | undefined) ??
			(obj.date as string | undefined) ??
			null,
		preferredTestDriveDate: (obj.preferredTestDriveDate as string | undefined) ?? null,
		preferredTestDriveTime: (obj.preferredTestDriveTime as string | undefined) ?? null,
		notes:
			(obj.notes as string | undefined) ??
			(customer.notes as string | undefined) ??
			null,
		status: String(obj.status ?? "New"),
		priority: String(obj.priority ?? "Normal"),
		assignedStaffId: String(obj.assignedStaffId ?? ""),
		assignedStaffName: (obj.assignedStaffName as string | undefined) ?? null,
		assignedManagerName: (obj.assignedManagerName as string | undefined) ?? null,
		nextFollowUpDate: String(obj.nextFollowUpDate ?? ""),
		followUpNotes: String(obj.followUpNotes ?? ""),
		activityHistory: Array.isArray(obj.activityHistory)
			? (obj.activityHistory as Array<Record<string, unknown>>)
			: [],
	};
}

export function getEnquiryStatusBadgeVariant(status?: string): BadgeVariant {
	switch (status) {
		case "New":
			return "accent";
		case "Completed":
			return "success";
		case "Follow-up Required":
			return "error";
		case "In Progress":
		case "Contacted":
			return "primary";
		case "Not Interested":
		default:
			return "neutral";
	}
}

export function getEnquiryPriorityBadgeVariant(priority?: string): BadgeVariant {
	switch (priority) {
		case "High":
			return "error";
		case "Normal":
			return "primary";
		case "Low":
		default:
			return "neutral";
	}
}

export function filterEnquiries(
	enquiries: LegacyEnquiryRecord[],
	filters: { search: string; enquiryType: string; status: string },
): LegacyEnquiryRecord[] {
	const query = filters.search.trim().toLowerCase();
	return enquiries.filter((item) => {
		if (query) {
			const matchesQuery =
				item.customerName.toLowerCase().includes(query) ||
				item.contactNumber.toLowerCase().includes(query) ||
				(item.relatedVehicleName ?? "").toLowerCase().includes(query) ||
				(item.relatedVehicleId ?? "").toLowerCase().includes(query);
			if (!matchesQuery) return false;
		}
		if (
			filters.enquiryType !== "All" &&
			item.enquiryType !== filters.enquiryType
		) {
			return false;
		}
		if (filters.status !== "All" && item.status !== filters.status) {
			return false;
		}
		return true;
	});
}
