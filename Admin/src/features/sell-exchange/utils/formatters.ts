import { API_BASE_URL } from "../../../services/apiClient";
import type { BadgeVariant, InternalNote } from "../../../types/common";
import type { SellRequestPhoto } from "../../../types/sellRequest";
import type { SellRequestFilterState } from "../types";

export interface NormalizedSellRequest {
	id: string;
	requestType: "Sell" | "Exchange";
	status: string;
	submittedAt: string | null;
	customer: {
		name: string;
		phone: string;
		whatsappNumber: string;
		email: string;
		contactMethod: string;
		city: string;
		notes: string;
	};
	vehicle: {
		category: string;
		year: string | number;
		brand: string;
		model: string;
		variant: string;
		bodyType: string;
		km: number | null;
		fuel: string;
		transmission: string;
		condition: string;
		conditionDisclosure: string;
		expectedPrice: string | number;
		registrationNumber: string;
		photoCount: number;
	};
	consent: {
		status: string;
		accepted: boolean | null;
		consentType: string | null;
		consentVersion: string | null;
		consentText: string | null;
		acceptedAt: string | null;
	};
	exchange: {
		selectedVehicleId: string;
		interestedBrand: string;
		interestedModel: string;
		preferredBudget: string;
	} | null;
	photos: SellRequestPhoto[];
	photoUploadStatus: string;
	inspectionStatus: string;
	estimatedValueInr: string | number;
	finalOfferInr: string | number;
	valuationNotes: string;
	nextFollowUpDate: string;
	followUpNotes: string;
	rejectionReason: string;
	verifiedAt: string | null;
	linkedVehicleId: string | null;
	linkedEnquiryId: string | null;
	updatedAt: string | null;
	updateHistory: Array<{
		id?: string;
		action?: string;
		actorName?: string;
		timestamp?: string;
		note?: string;
	}>;
	internalNotesList: InternalNote[];
	latestNoteSummary: (InternalNote & {
		activeFollowUp?: { noteId?: string; followUpState?: string };
	}) | null;
	insights: Record<string, unknown> | null;
}

export function getSellRequestTypeBadgeVariant(requestType: string): BadgeVariant {
	return requestType === "Exchange" ? "accent" : "primary";
}

export function normalizeSellRequestStatus(rawStatus: string | null | undefined): string {
	switch (rawStatus) {
		case undefined:
		case null:
		case "":
		case "New":
		case "Pending":
			return "Pending";
		case "Approved for Vehicle Addition":
		case "Verified":
			return "Verified";
		case "Vehicle Added":
		case "Converted to Inventory":
			return "Converted to Inventory";
		case "Under Review":
		case "Enquiry":
		case "Rejected":
			return rawStatus;
		default:
			return rawStatus;
	}
}

export function isSellRequestEligibleForConversion(
	record: Pick<NormalizedSellRequest, "status" | "linkedVehicleId"> | null | undefined,
): boolean {
	if (!record) return false;
	return record.status === "Verified" && !record.linkedVehicleId;
}

export function getSellRequestStatusBadgeVariant(status?: string | null): BadgeVariant {
	const normalized = normalizeSellRequestStatus(status);
	switch (normalized) {
		case "Pending":
			return "accent";
		case "Verified":
		case "Converted to Inventory":
			return "success";
		case "Rejected":
			return "error";
		case "Under Review":
		case "Enquiry":
			return "primary";
		default:
			return "neutral";
	}
}

export function formatKilometres(km: number | string | null | undefined): string {
	if (km === null || km === undefined || km === "" || Number.isNaN(Number(km))) {
		return "Not supplied";
	}
	return `${new Intl.NumberFormat("en-IN").format(Number(km))} km`;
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

export function extractSellRequestCollection(payload: unknown): Record<string, unknown>[] {
	if (Array.isArray(payload)) return payload as Record<string, unknown>[];
	if (!payload || typeof payload !== "object") return [];
	const obj = payload as Record<string, unknown>;
	if (Array.isArray(obj.items)) return obj.items as Record<string, unknown>[];
	if (Array.isArray(obj.requests)) return obj.requests as Record<string, unknown>[];
	return [];
}

export function extractSellRequestSummaryCounts(payload: unknown) {
	if (Array.isArray(payload)) {
		const list = payload as Array<{ status?: string }>;
		return {
			total: list.length,
			newCount: list.filter(
				(r) => normalizeSellRequestStatus(r.status) === "Pending",
			).length,
			underReviewCount: list.filter((r) => {
				const st = normalizeSellRequestStatus(r.status);
				return st === "Under Review" || st === "Enquiry";
			}).length,
			approvedOrAddedCount: list.filter((r) => {
				const st = normalizeSellRequestStatus(r.status);
				return st === "Verified" || st === "Converted to Inventory";
			}).length,
		};
	}

	if (!payload || typeof payload !== "object") {
		return {
			total: null,
			newCount: null,
			underReviewCount: null,
			approvedOrAddedCount: null,
		};
	}

	const obj = payload as Record<string, unknown>;
	const summary = ((obj.summary ?? obj.counts) || {}) as Record<string, unknown>;
	const pagination = (obj.pagination || {}) as Record<string, unknown>;
	const meta = (obj.meta || {}) as Record<string, unknown>;

	const total =
		toFiniteNumber(summary.total) ??
		toFiniteNumber(summary.totalRequests) ??
		toFiniteNumber(obj.total) ??
		toFiniteNumber(obj.totalCount) ??
		toFiniteNumber(pagination.total) ??
		toFiniteNumber(meta.total) ??
		null;
	const newCount =
		toFiniteNumber(summary.new) ??
		toFiniteNumber(summary.newCount) ??
		toFiniteNumber(summary.pending) ??
		null;
	const underReviewCount =
		toFiniteNumber(summary.underReview) ??
		toFiniteNumber(summary.underReviewCount) ??
		toFiniteNumber(summary.enquiry) ??
		null;
	const approvedOrAddedCount =
		toFiniteNumber(summary.approvedOrAdded) ??
		toFiniteNumber(summary.approvedOrAddedCount) ??
		toFiniteNumber(summary.verified) ??
		null;

	return { total, newCount, underReviewCount, approvedOrAddedCount };
}

function normalizeRequestType(rawType: unknown): "Sell" | "Exchange" {
	const value = String(rawType ?? "").trim().toLowerCase();
	if (value === "exchange" || value === "exchange my car") {
		return "Exchange";
	}
	return "Sell";
}

export function normalizeSellRequestRecord(raw: unknown): NormalizedSellRequest | null {
	if (!raw || typeof raw !== "object") return null;
	const obj = raw as Record<string, unknown>;

	const normalizedStatus = normalizeSellRequestStatus(obj.status as string | undefined);

	const customerObj = ((obj.customer && typeof obj.customer === "object"
		? obj.customer
		: {}) as Record<string, unknown>);
	const vehicleObj = ((obj.vehicle && typeof obj.vehicle === "object"
		? obj.vehicle
		: {}) as Record<string, unknown>);
	const exchangeObj = ((obj.exchange && typeof obj.exchange === "object"
		? obj.exchange
		: {}) as Record<string, unknown>);
	const consentObj = ((obj.consent && typeof obj.consent === "object"
		? obj.consent
		: {}) as Record<string, unknown>);
	const requestType = normalizeRequestType(obj.requestType ?? obj.type);

	const rawPhotos = Array.isArray(obj.photos)
		? (obj.photos as Array<Record<string, unknown>>)
		: [];

	const notesList = Array.isArray(obj.internalNotesList)
		? (obj.internalNotesList as InternalNote[])
		: Array.isArray(obj.internalNotes)
			? (obj.internalNotes as InternalNote[])
			: [];

	return {
		id: String(obj.id ?? obj.enquiryId ?? ""),
		requestType,
		status: normalizedStatus,
		submittedAt: (obj.submittedAt ?? obj.receivedAt ?? null) as string | null,
		customer: {
			name: String(customerObj.name ?? obj.customerName ?? ""),
			phone: String(customerObj.phone ?? obj.contactNumber ?? ""),
			whatsappNumber: String(customerObj.whatsappNumber ?? obj.whatsappNumber ?? ""),
			email: String(customerObj.email ?? obj.email ?? ""),
			contactMethod: String(
				customerObj.contactMethod ?? obj.preferredContactMethod ?? "Not supplied",
			),
			city: String(customerObj.city ?? obj.city ?? ""),
			notes: String(customerObj.notes ?? obj.notes ?? ""),
		},
		vehicle: {
			category: String(vehicleObj.category ?? ""),
			year: (vehicleObj.year ?? vehicleObj.manufacturingYear ?? "") as string | number,
			brand: String(vehicleObj.brand ?? vehicleObj.make ?? ""),
			model: String(vehicleObj.model ?? ""),
			variant: String(vehicleObj.variant ?? ""),
			bodyType: String(vehicleObj.bodyType ?? ""),
			km: (vehicleObj.km ?? vehicleObj.kilometresDriven ?? null) as number | null,
			fuel: String(vehicleObj.fuel ?? vehicleObj.fuelType ?? ""),
			transmission: String(vehicleObj.transmission ?? ""),
			condition: String(vehicleObj.condition ?? ""),
			conditionDisclosure: String(
				vehicleObj.conditionDisclosure ?? obj.conditionDisclosure ?? "",
			),
			expectedPrice: (vehicleObj.expectedPrice ?? "") as string | number,
			registrationNumber: String(
				vehicleObj.registrationNumber ?? obj.registrationNumber ?? "",
			),
			photoCount: Number(
				vehicleObj.photoCount ?? rawPhotos.length,
			),
		},
		consent: (() => {
			const hasNewShape =
				obj.consent !== undefined &&
				obj.consent !== null &&
				(typeof obj.consent === "boolean" || "accepted" in consentObj);

			if (!hasNewShape) {
				return {
					status: "LEGACY / NOT RECORDED",
					accepted: null,
					consentType: null,
					consentVersion: (consentObj.version as string | null | undefined) ?? null,
					consentText: null,
					acceptedAt: (consentObj.timestamp as string | null | undefined) ?? null,
				};
			}

			const accepted = consentObj.accepted === true;
			const consentType =
				typeof consentObj.consentType === "string" && consentObj.consentType.trim()
					? consentObj.consentType.trim()
					: null;
			const consentVersion =
				typeof consentObj.consentVersion === "string" && consentObj.consentVersion.trim()
					? consentObj.consentVersion.trim()
					: null;
			const consentText =
				typeof consentObj.consentText === "string" && consentObj.consentText.trim()
					? consentObj.consentText.trim()
					: null;
			const acceptedAt = (consentObj.acceptedAt ?? consentObj.timestamp ?? null) as string | null;
			const isValidConfirmed =
				accepted && Boolean(consentType) && Boolean(consentVersion) && Boolean(consentText);

			return {
				status: isValidConfirmed ? "CONFIRMED" : "NOT CONFIRMED",
				accepted,
				consentType,
				consentVersion,
				consentText,
				acceptedAt,
			};
		})(),
		exchange:
			requestType === "Exchange"
				? {
						selectedVehicleId: String(
							exchangeObj.selectedVehicleId ?? obj.selectedVehicleId ?? "",
						),
						interestedBrand: String(
							exchangeObj.interestedBrand ?? obj.interestedBrand ?? "",
						),
						interestedModel: String(
							exchangeObj.interestedModel ?? obj.interestedModel ?? "",
						),
						preferredBudget: String(
							exchangeObj.preferredBudget ?? obj.preferredBudget ?? "",
						),
					}
				: null,
		photos: rawPhotos.map((photo) => {
			const rawUrl = String(photo?.url ?? "");
			const resolvedUrl =
				rawUrl.startsWith("/") && API_BASE_URL
					? `${API_BASE_URL}${rawUrl}`
					: rawUrl;
			return {
				id: typeof photo.id === "string" ? photo.id : undefined,
				name: typeof photo.name === "string" ? photo.name : undefined,
				url: resolvedUrl,
			};
		}),
		photoUploadStatus: String(
			obj.photoUploadStatus ??
				(normalizedStatus === "Rejected"
					? "cleared"
					: rawPhotos.length > 0
						? "uploaded"
						: Number(vehicleObj.photoCount ?? obj.photoCount ?? 0) > 0
							? "pending"
							: "none"),
		),
		inspectionStatus: String(obj.inspectionStatus ?? "Not Scheduled"),
		estimatedValueInr: (obj.estimatedValueInr ?? "") as string | number,
		finalOfferInr: (obj.finalOfferInr ?? "") as string | number,
		valuationNotes: String(obj.valuationNotes ?? ""),
		nextFollowUpDate: String(obj.nextFollowUpDate ?? ""),
		followUpNotes: String(obj.followUpNotes ?? ""),
		rejectionReason: String(obj.rejectionReason ?? ""),
		verifiedAt: (obj.verifiedAt as string | null | undefined) ?? null,
		linkedVehicleId: (obj.linkedVehicleId as string | null | undefined) ?? null,
		linkedEnquiryId: (obj.linkedEnquiryId as string | null | undefined) ?? null,
		updatedAt: (obj.updatedAt as string | null | undefined) ?? null,
		updateHistory: Array.isArray(obj.updateHistory)
			? (obj.updateHistory as NormalizedSellRequest["updateHistory"])
			: [],
		internalNotesList: notesList,
		latestNoteSummary: (obj.latestNoteSummary as NormalizedSellRequest["latestNoteSummary"]) ?? null,
		insights: (obj.insights as Record<string, unknown> | null | undefined) ?? null,
	};
}

export function filterSellRequests(
	records: NormalizedSellRequest[],
	filters: SellRequestFilterState,
): NormalizedSellRequest[] {
	const query = filters.search.trim().toLowerCase();
	return records.filter((item) => {
		if (query) {
			const matchesQuery =
				item.customer.name.toLowerCase().includes(query) ||
				item.customer.phone.toLowerCase().includes(query) ||
				item.id.toLowerCase().includes(query) ||
				item.vehicle.brand.toLowerCase().includes(query) ||
				item.vehicle.model.toLowerCase().includes(query) ||
				item.vehicle.registrationNumber.toLowerCase().includes(query);
			if (!matchesQuery) return false;
		}
		if (
			filters.requestType &&
			filters.requestType !== "All" &&
			item.requestType !== filters.requestType
		) {
			return false;
		}
		if (filters.status !== "All" && item.status !== filters.status) {
			return false;
		}
		if (filters.brand !== "All" && item.vehicle.brand !== filters.brand) {
			return false;
		}
		return true;
	});
}
