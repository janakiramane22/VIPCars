import type { BadgeVariant } from "../../../types/common";
import type {
	FinanceEligibilityStatus,
	FinanceEnquiryRecord,
	FinanceSummaryCounts,
} from "../../../types/financeEnquiry";

export {
	formatIndianDate,
	formatPhoneDisplay,
	formatTelHref,
} from "../../enquiries/utils/formatters";

export const ELIGIBILITY_STATUS_OPTIONS: FinanceEligibilityStatus[] = [
	"Pending Review",
	"Eligible",
	"Not Eligible",
];

export const FINANCE_TYPE_OPTIONS = [
	"General Finance Enquiry",
	"Vehicle-Specific Finance Enquiry",
] as const;

export function getFinanceType(item?: Partial<FinanceEnquiryRecord> | null): string {
	if (item?.financeType) return item.financeType;
	return item?.selectedCarId
		? "Vehicle-Specific Finance Enquiry"
		: "General Finance Enquiry";
}

export function getFinanceTypeBadgeVariant(financeType: string): BadgeVariant {
	return financeType === "Vehicle-Specific Finance Enquiry"
		? "primary"
		: "neutral";
}

export const CONTACT_STATUS_OPTIONS = [
	"New",
	"Contacted",
	"Follow-up Required",
	"Closed",
] as const;

export function getEligibilityBadgeVariant(status?: string): BadgeVariant {
	switch (status) {
		case "Eligible":
			return "success";
		case "Not Eligible":
			return "error";
		case "Pending Review":
		default:
			return "accent";
	}
}

export function getContactBadgeVariant(status?: string): BadgeVariant {
	switch (status) {
		case "Contacted":
			return "primary";
		case "Follow-up Required":
			return "accent";
		case "Closed":
			return "neutral";
		case "New":
		default:
			return "primary";
	}
}

export function formatFinanceWhatsAppHref(
	enquiry?: Partial<FinanceEnquiryRecord> | null,
): string | null {
	const digits = String(enquiry?.phone ?? "").replace(/\D/g, "");
	if (!digits) return null;
	const normalized = digits.length === 10 ? `91${digits}` : digits;
	const vehicle = enquiry?.carLabel || "your finance enquiry";
	const message = [
		`Hello ${enquiry?.customerName || ""},`,
		"",
		`Thank you for submitting your finance enquiry (${enquiry?.id || ""}) with VIP CARS Coimbatore for ${vehicle}.`,
		"Our team has reviewed your request and would like to discuss your finance options.",
		"",
		"Thank you,",
		"VIP CARS Coimbatore",
	].join("\n");
	return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function extractFinanceEnquiryCollection(payload: unknown): FinanceEnquiryRecord[] {
	if (Array.isArray(payload)) return payload as FinanceEnquiryRecord[];
	if (!payload || typeof payload !== "object") return [];
	const obj = payload as Record<string, unknown>;
	if (Array.isArray(obj.items)) return obj.items as FinanceEnquiryRecord[];
	return [];
}

export function extractFinanceSummary(payload: unknown): FinanceSummaryCounts {
	const summary =
		payload && typeof payload === "object"
			? ((payload as Record<string, unknown>).summary as Record<string, unknown> | undefined) ?? {}
			: {};
	const toNum = (v: unknown): number | null =>
		typeof v === "number" && Number.isFinite(v) ? v : null;
	return {
		total: toNum(summary.total),
		pendingReview: toNum(summary.pendingReview),
		eligible: toNum(summary.eligible),
		notEligible: toNum(summary.notEligible),
	};
}
