import type { BuyEnquiryRecord, BuyRequestStatus, BuyRequestSummary } from "../../../types/buyEnquiry";
import type { BadgeVariant } from "../../../types/common";
import {
	formatIndianDate,
	formatPhoneDisplay,
	formatTelHref,
} from "../../enquiries/utils/formatters";
import { formatInr } from "../../vehicles/utils/formatters";

export { formatIndianDate, formatInr, formatPhoneDisplay, formatTelHref };

export function formatCustomerComment(raw: unknown): string | null {
	if (typeof raw !== "string") return null;
	const trimmed = raw.trim();
	return trimmed.length > 0 ? trimmed : null;
}

export type FinancePreferenceDisplay = "Yes" | "No" | null;

export function formatFinancePreference(value: unknown): FinancePreferenceDisplay {
	if (value === true) return "Yes";
	if (value === false) return "No";
	if (typeof value === "string") {
		const normalized = value.trim().toLowerCase();
		if (normalized === "yes" || normalized === "true") return "Yes";
		if (normalized === "no" || normalized === "false") return "No";
	}
	return null;
}

export function getFinancePreferenceVariant(
	preference: FinancePreferenceDisplay,
): BadgeVariant {
	if (preference === "Yes") return "accent";
	return "neutral";
}

export const BUY_REQUEST_STATUS_OPTIONS: BuyRequestStatus[] = [
	"Pending",
	"Contacted",
	"Interested",
	"Closed",
];

export function getBuyRequestStatusVariant(status?: string): BadgeVariant {
	if (status === "Interested") return "success";
	if (status === "Pending") return "accent";
	if (status === "Contacted") return "primary";
	return "neutral";
}

export function getVehicleAvailabilityVariant(status?: string): BadgeVariant {
	if (status === "Available") return "success";
	if (status === "Reserved") return "accent";
	if (status === "Sold") return "error";
	return "neutral";
}

export function extractBuyRequestCollection(payload: unknown): BuyEnquiryRecord[] {
	if (Array.isArray(payload)) return payload as BuyEnquiryRecord[];
	if (payload && typeof payload === "object") {
		const obj = payload as Record<string, unknown>;
		if (Array.isArray(obj.items)) return obj.items as BuyEnquiryRecord[];
		if (Array.isArray(obj.requests)) return obj.requests as BuyEnquiryRecord[];
	}
	return [];
}

export function extractBuyRequestSummary(
	payload: unknown,
	items: BuyEnquiryRecord[] = [],
): BuyRequestSummary {
	const summary =
		payload && !Array.isArray(payload) && typeof payload === "object"
			? ((payload as Record<string, unknown>).summary as Partial<BuyRequestSummary> | undefined)
			: undefined;

	if (summary && typeof summary.total === "number") {
		return {
			total: summary.total,
			pending:
				typeof summary.pending === "number"
					? summary.pending
					: items.filter((item) => (item.status ?? "Pending") === "Pending")
							.length,
			contacted:
				typeof summary.contacted === "number"
					? summary.contacted
					: items.filter((item) => item.status === "Contacted").length,
			interested:
				typeof summary.interested === "number"
					? summary.interested
					: items.filter((item) => item.status === "Interested").length,
			closed:
				typeof summary.closed === "number"
					? summary.closed
					: items.filter((item) => item.status === "Closed").length,
		};
	}

	return {
		total: items.length,
		pending: items.filter((item) => (item.status ?? "Pending") === "Pending")
			.length,
		contacted: items.filter((item) => item.status === "Contacted").length,
		interested: items.filter((item) => item.status === "Interested").length,
		closed: items.filter((item) => item.status === "Closed").length,
	};
}

export function formatBuyRequestWhatsAppHref(item?: BuyEnquiryRecord | null): string | null {
	const digits = String(item?.mobileNumber ?? item?.phone ?? "").replace(
		/\D/g,
		"",
	);
	if (digits.length < 10) return null;
	const normalized = digits.length === 10 ? `91${digits}` : digits;
	const vehicleLabel =
		item?.vehicleLabel || item?.vehicleId || "your vehicle enquiry";
	const text = `Hello ${item?.customerName || ""}, thank you for your enquiry with VIP CARS regarding ${vehicleLabel} (Ref: ${item?.id || ""}).`;
	return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
