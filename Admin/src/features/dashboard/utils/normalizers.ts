import type { BuyRequestSummary } from "../../../types/buyEnquiry";
import type { FinanceSummaryCounts } from "../../../types/financeEnquiry";
import type { VehicleSummaryCounts } from "../../../types/vehicle";
import {
	formatIndianDate,
	formatPhoneDisplay,
} from "../../enquiries/utils/formatters";
import {
	normalizeSellRequestRecord,
	normalizeSellRequestStatus,
} from "../../sell-exchange/utils/formatters";
import { normalizeTestimonialRecord } from "../../testimonials/utils/formatters";
import { formatInr } from "../../vehicles/utils/formatters";
import type {
	RecentActivityEvent,
	RecentUnifiedRequestRow,
	RecentVehicleRow,
} from "../types";
import type { RecentEnquiryRow } from "../components/RecentEnquiriesCard";
import type { RecentSellRequestRow } from "../components/RecentSellRequestsCard";
import type { RecentTestimonialRow } from "../components/RecentTestimonialsCard";

function toFiniteNumber(value: unknown): number | null {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function extractCollection(
	payload: unknown,
	nestedKeys: string[] = ["items"],
): Record<string, unknown>[] {
	if (Array.isArray(payload)) return payload as Record<string, unknown>[];
	if (!payload || typeof payload !== "object") return [];
	const obj = payload as Record<string, unknown>;
	for (const key of nestedKeys) {
		if (Array.isArray(obj[key])) {
			return obj[key] as Record<string, unknown>[];
		}
	}
	return [];
}

export function extractTotalCount(payload: unknown): number | null {
	if (Array.isArray(payload)) return payload.length;
	if (!payload || typeof payload !== "object") return null;

	const obj = payload as Record<string, unknown>;
	const pagination = obj.pagination as Record<string, unknown> | undefined;
	const meta = obj.meta as Record<string, unknown> | undefined;
	const summary = obj.summary as Record<string, unknown> | undefined;
	const counts = obj.counts as Record<string, unknown> | undefined;

	const candidates = [
		obj.total,
		obj.totalCount,
		pagination?.total,
		meta?.total,
		summary?.total,
		counts?.total,
	];

	for (const candidate of candidates) {
		const num = toFiniteNumber(candidate);
		if (num !== null) return num;
	}
	return null;
}

export function extractVehicleSummaryCounts(payload: unknown): VehicleSummaryCounts {
	if (Array.isArray(payload)) {
		const list = payload as Array<{ availability?: string; status?: string }>;
		return {
			totalVehicles: list.length,
			availableVehicles: list.filter(
				(v) => (v.availability ?? v.status) === "Available",
			).length,
			reservedVehicles: list.filter(
				(v) => (v.availability ?? v.status) === "Reserved",
			).length,
			soldVehicles: list.filter(
				(v) => (v.availability ?? v.status) === "Sold",
			).length,
		};
	}

	if (!payload || typeof payload !== "object") {
		return {
			totalVehicles: null,
			availableVehicles: null,
			reservedVehicles: null,
			soldVehicles: null,
		};
	}

	const obj = payload as Record<string, unknown>;
	const summary = ((obj.summary ?? obj.counts) || {}) as Record<string, unknown>;
	const totalVehicles =
		toFiniteNumber(summary.totalVehicles) ??
		toFiniteNumber(summary.total) ??
		extractTotalCount(payload);
	const availableVehicles =
		toFiniteNumber(summary.availableVehicles) ??
		toFiniteNumber(summary.available) ??
		null;
	const reservedVehicles =
		toFiniteNumber(summary.reservedVehicles) ??
		toFiniteNumber(summary.reserved) ??
		null;
	const soldVehicles =
		toFiniteNumber(summary.soldVehicles) ?? toFiniteNumber(summary.sold) ?? null;

	return {
		totalVehicles,
		availableVehicles,
		reservedVehicles,
		soldVehicles,
	};
}

function countByField(
	items: Record<string, unknown>[],
	getter: (item: Record<string, unknown>) => unknown,
): Array<{ label: string; count: number }> {
	const counts = new Map<string, number>();
	for (const item of items) {
		const key = String(getter(item) ?? "").trim() || "Unknown";
		counts.set(key, (counts.get(key) ?? 0) + 1);
	}
	return Array.from(counts.entries())
		.map(([label, count]) => ({ label, count }))
		.sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function computeVehicleDistributions(payload: unknown) {
	const items = extractCollection(payload, ["items", "vehicles"]);
	return {
		total: items.length,
		byBrand: countByField(items, (v) => v.make),
		byFuel: countByField(items, (v) => v.fuelType),
		byTransmission: countByField(items, (v) => v.transmission),
	};
}

export function computeRequestAnalytics(payload: unknown) {
	const items = extractCollection(payload, ["items", "requests"]);
	const summary =
		payload && !Array.isArray(payload) && typeof payload === "object"
			? (((payload as Record<string, unknown>).summary as Record<string, unknown>) ?? {})
			: {};

	let pendingSell = 0;
	let pending = 0;
	let underReview = 0;
	let verified = 0;
	let rejected = 0;
	let converted = 0;
	let sellCount = 0;

	for (const raw of items) {
		const type = raw.requestType ?? raw.type ?? "Sell";
		if (type === "Exchange") continue;
		sellCount += 1;

		const st = normalizeSellRequestStatus(String(raw.status ?? ""));
		if (st === "Pending") {
			pending += 1;
			pendingSell += 1;
		} else if (st === "Under Review" || st === "Enquiry") {
			underReview += 1;
		} else if (st === "Verified") {
			verified += 1;
		} else if (st === "Rejected") {
			rejected += 1;
		} else if (st === "Converted to Inventory") {
			converted += 1;
		}
	}

	return {
		total: items.length
			? sellCount
			: (toFiniteNumber(summary.sellCount) ?? toFiniteNumber(summary.total) ?? 0),
		sellCount: items.length ? sellCount : (toFiniteNumber(summary.sellCount) ?? 0),
		pendingSell: items.length
			? pendingSell
			: (toFiniteNumber(summary.pendingSellRequests) ?? 0),
		pending: items.length ? pending : (toFiniteNumber(summary.new) ?? 0),
		underReview: items.length
			? underReview
			: (toFiniteNumber(summary.underReview) ?? 0),
		verified: items.length
			? verified
			: (toFiniteNumber(summary.verifiedRequests) ?? 0),
		rejected: items.length ? rejected : (toFiniteNumber(summary.rejected) ?? 0),
		converted: items.length ? converted : (toFiniteNumber(summary.converted) ?? 0),
	};
}

export function normalizeRecentlyVerifiedRequests(payload: unknown) {
	const rawList = extractCollection(payload, ["items", "requests"]);
	return rawList
		.map((item) => normalizeSellRequestRecord(item))
		.filter((r): r is NonNullable<typeof r> => Boolean(r?.verifiedAt))
		.sort((a, b) => String(b.verifiedAt).localeCompare(String(a.verifiedAt)))
		.slice(0, 5);
}

export function extractCombinedSellRequestsTotal(payload: unknown): number | null {
	if (Array.isArray(payload)) return payload.length;
	if (!payload || typeof payload !== "object") return null;

	const directTotal = extractTotalCount(payload);
	if (directTotal !== null) return directTotal;

	const obj = payload as Record<string, unknown>;
	const summary = ((obj.summary ?? obj.counts) || {}) as Record<string, unknown>;
	const sellCount = toFiniteNumber(summary.sell ?? summary.sellCount);
	const exchangeCount = toFiniteNumber(
		summary.exchange ?? summary.exchangeCount,
	);
	if (sellCount !== null && exchangeCount !== null) {
		return sellCount + exchangeCount;
	}

	return null;
}

export function extractBuySummaryCounts(payload: unknown): BuyRequestSummary {
	if (Array.isArray(payload)) {
		const list = payload as Array<{ status?: string }>;
		return {
			total: list.length,
			pending: list.filter((item) => (item.status ?? "Pending") === "Pending").length,
			contacted: list.filter((item) => item.status === "Contacted").length,
			interested: list.filter((item) => item.status === "Interested").length,
			closed: list.filter((item) => item.status === "Closed").length,
		};
	}
	if (!payload || typeof payload !== "object") {
		return { total: null, pending: null, contacted: null, interested: null, closed: null };
	}
	const summary = (((payload as Record<string, unknown>).summary ?? {}) as Record<string, unknown>);
	const items = extractCollection(payload, ["items"]);
	return {
		total: toFiniteNumber(summary.total) ?? items.length,
		pending:
			toFiniteNumber(summary.pending) ??
			items.filter((item) => (item.status ?? "Pending") === "Pending").length,
		contacted:
			toFiniteNumber(summary.contacted) ??
			items.filter((item) => item.status === "Contacted").length,
		interested:
			toFiniteNumber(summary.interested) ??
			items.filter((item) => item.status === "Interested").length,
		closed:
			toFiniteNumber(summary.closed) ??
			items.filter((item) => item.status === "Closed").length,
	};
}

export function extractFinanceSummaryCounts(payload: unknown): FinanceSummaryCounts {
	if (Array.isArray(payload)) {
		const list = payload as Array<{ eligibilityStatus?: string }>;
		return {
			total: list.length,
			pendingReview: list.filter(
				(item) => (item.eligibilityStatus ?? "Pending Review") === "Pending Review",
			).length,
			eligible: list.filter((item) => item.eligibilityStatus === "Eligible").length,
			notEligible: list.filter((item) => item.eligibilityStatus === "Not Eligible").length,
		};
	}
	if (!payload || typeof payload !== "object") {
		return { total: null, pendingReview: null, eligible: null, notEligible: null };
	}
	const summary = (((payload as Record<string, unknown>).summary ?? {}) as Record<string, unknown>);
	const items = extractCollection(payload, ["items"]);
	return {
		total: toFiniteNumber(summary.total) ?? items.length,
		pendingReview:
			toFiniteNumber(summary.pendingReview) ??
			items.filter(
				(item) => (item.eligibilityStatus ?? "Pending Review") === "Pending Review",
			).length,
		eligible:
			toFiniteNumber(summary.eligible) ??
			items.filter((item) => item.eligibilityStatus === "Eligible").length,
		notEligible:
			toFiniteNumber(summary.notEligible) ??
			items.filter((item) => item.eligibilityStatus === "Not Eligible").length,
	};
}

export function normalizeRecentVehicles(payload: unknown): RecentVehicleRow[] {
	const rawList = extractCollection(payload, ["items", "vehicles"]);
	return rawList.slice(0, 5).map((vehicle) => {
		const nameFromParts = [vehicle.make, vehicle.model, vehicle.variant]
			.filter(Boolean)
			.join(" ");
		const price =
			typeof vehicle.sellingPriceInr === "number"
				? formatInr(vehicle.sellingPriceInr)
				: typeof vehicle.price === "number"
					? formatInr(vehicle.price)
					: String(vehicle.priceFormatted || "—");
		const images = Array.isArray(vehicle.images)
			? (vehicle.images as Array<{ url?: string }>)
			: [];
		const firstImage = images.find((img) => Boolean(img?.url));

		return {
			id: String(vehicle.id ?? vehicle.vehicleId ?? ""),
			make: String(vehicle.make ?? ""),
			model: String(vehicle.model ?? ""),
			variant: String(vehicle.variant ?? ""),
			name: String(vehicle.name || nameFromParts || "—"),
			year: (vehicle.manufacturingYear ?? vehicle.year ?? "—") as string | number,
			priceFormatted: price,
			status: String(vehicle.availability ?? vehicle.status ?? "Unknown"),
			thumbnailUrl: firstImage?.url ?? null,
			addedDateFormatted: formatIndianDate(
				(vehicle.createdAt ?? vehicle.addedAt ?? null) as string | null,
			),
		};
	});
}

export function normalizeRecentEnquiries(payload: unknown): RecentEnquiryRow[] {
	const rawList = extractCollection(payload, ["items", "enquiries"]);
	return rawList.slice(0, 5).map((enquiry) => {
		const customer = (enquiry.customer && typeof enquiry.customer === "object"
			? enquiry.customer
			: {}) as Record<string, unknown>;
		return {
			id: String(enquiry.id ?? enquiry.enquiryId ?? ""),
			customerName: String(enquiry.customerName ?? customer.name ?? "—"),
			contact: formatPhoneDisplay(
				String(enquiry.contactNumber ?? enquiry.contact ?? customer.phone ?? ""),
			),
			enquiryType: String(enquiry.enquiryType ?? enquiry.type ?? "General Enquiry"),
			relatedVehicleName:
				(enquiry.relatedVehicleName as string | undefined) ??
				(enquiry.vehicleName as string | undefined) ??
				null,
			relatedVehicleId:
				(enquiry.relatedVehicleId as string | undefined) ??
				(enquiry.vehicleId as string | undefined) ??
				null,
			preferredTestDriveDate: (enquiry.preferredTestDriveDate as string | undefined) ?? null,
			preferredTestDriveTime: (enquiry.preferredTestDriveTime as string | undefined) ?? null,
			dateFormatted: formatIndianDate(
				(enquiry.receivedAt ?? enquiry.createdAt ?? enquiry.date) as string | undefined,
			),
			status: String(enquiry.status ?? "New"),
		};
	});
}

export function normalizeRecentSellRequests(payload: unknown): RecentSellRequestRow[] {
	const rawList = extractCollection(payload, ["items", "requests"]);
	return rawList
		.slice(0, 5)
		.map((item) => normalizeSellRequestRecord(item))
		.filter((r): r is NonNullable<typeof r> => Boolean(r))
		.map((record) => {
			const rawExpected = record.vehicle.expectedPrice;
			const expectedPriceFormatted =
				typeof rawExpected === "number" && Number.isFinite(rawExpected)
					? formatInr(rawExpected)
					: rawExpected
						? String(rawExpected)
						: "—";

			return {
				id: record.id,
				requestType: record.requestType,
				customerName: record.customer.name || "—",
				contact: formatPhoneDisplay(record.customer.phone),
				vehicleTitle:
					[record.vehicle.brand, record.vehicle.model]
						.filter(Boolean)
						.join(" ") || "—",
				vehicleMeta: [
					record.vehicle.year || null,
					record.vehicle.registrationNumber || null,
				]
					.filter(Boolean)
					.join(" · "),
				expectedPriceFormatted,
				dateFormatted: formatIndianDate(record.submittedAt),
				status: record.status,
			};
		});
}

export function normalizeRecentTestimonials(payload: unknown): RecentTestimonialRow[] {
	const rawList = extractCollection(payload, ["items", "testimonials"]);
	return rawList
		.slice(0, 5)
		.map((item) => normalizeTestimonialRecord(item))
		.filter((r): r is NonNullable<typeof r> => Boolean(r))
		.map((record) => ({
			id: record.id,
			customerName: record.customerName || "—",
			content: record.content || "—",
			rating: record.rating,
			status: record.status,
			createdDateFormatted: formatIndianDate(record.createdAt),
		}));
}

export function normalizeRecentUnifiedRequests(
	sellPayload: unknown,
	financePayload: unknown,
	limit = 6,
	buyPayload: unknown = null,
): RecentUnifiedRequestRow[] {
	const sellRaw = extractCollection(sellPayload, ["items", "requests"]);
	const financeRaw = extractCollection(financePayload, ["items"]);
	const buyRaw = extractCollection(buyPayload, ["items"]);

	const unifiedSell: RecentUnifiedRequestRow[] = sellRaw
		.map((item) => normalizeSellRequestRecord(item))
		.filter(
			(record): record is NonNullable<typeof record> =>
				record !== null && record.requestType !== "Exchange",
		)
		.map((record) => ({
			key: `sell-${record.id}`,
			id: record.id,
			customerName: record.customer.name || "—",
			contact: formatPhoneDisplay(record.customer.phone),
			requestType: "Sell",
			vehicleLabel:
				[record.vehicle.brand, record.vehicle.model, record.vehicle.year]
					.filter(Boolean)
					.join(" ") || "—",
			rawTimestamp: record.submittedAt || "",
			dateFormatted: formatIndianDate(record.submittedAt),
			status: record.status || "Pending",
			to: `/sell-requests/${encodeURIComponent(record.id)}`,
		}));

	const unifiedFinance: RecentUnifiedRequestRow[] = financeRaw.map((item) => {
		const id = String(item.id ?? "");
		const rawDate = String(item.submittedAt ?? item.createdAt ?? "");
		const financeType = String(
			item.financeType ||
				(item.selectedCarId
					? "Vehicle-Specific Finance Enquiry"
					: "General Finance Enquiry"),
		);
		return {
			key: `fin-${id}`,
			id,
			customerName: String(item.customerName ?? "—"),
			contact: formatPhoneDisplay(String(item.phone ?? "")),
			requestType: financeType,
			vehicleLabel: item.selectedCarId
				? String(item.carLabel || item.selectedCarId)
				: "General finance assistance",
			rawTimestamp: rawDate,
			dateFormatted: formatIndianDate(rawDate),
			status: String(item.eligibilityStatus ?? "Pending Review"),
			to: `/finance-enquiries/${encodeURIComponent(id)}`,
		};
	});

	const unifiedBuy: RecentUnifiedRequestRow[] = buyRaw.map((item) => {
		const id = String(item.id ?? "");
		const rawDate = String(item.submittedAt ?? item.createdAt ?? "");
		return {
			key: `buy-${id}`,
			id,
			customerName: String(item.customerName ?? "—"),
			contact: formatPhoneDisplay(String(item.mobileNumber ?? item.phone ?? "")),
			requestType: "Buy Request",
			vehicleLabel: String(item.vehicleLabel || item.vehicleId || "—"),
			rawTimestamp: rawDate,
			dateFormatted: formatIndianDate(rawDate),
			status: String(item.status ?? "Pending"),
			to: `/buy-requests/${encodeURIComponent(id)}`,
		};
	});

	return [...unifiedBuy, ...unifiedSell, ...unifiedFinance]
		.sort((a, b) => String(b.rawTimestamp).localeCompare(String(a.rawTimestamp)))
		.slice(0, limit);
}

export function buildRecentActivityTimeline(
	vehiclesPayload: unknown,
	sellPayload: unknown,
	financePayload: unknown,
	limit = 7,
	buyPayload: unknown = null,
): RecentActivityEvent[] {
	const events: RecentActivityEvent[] = [];
	const vehicles = extractCollection(vehiclesPayload, ["items", "vehicles"]);
	for (const v of vehicles) {
		const label = [v.make, v.model].filter(Boolean).join(" ") || String(v.id ?? "");
		const id = String(v.id ?? v.vehicleId ?? "");
		if (v.createdAt) {
			events.push({
				id: `veh-add-${id}`,
				category: "Vehicle added",
				summary: `${label} (${id}) added to inventory`,
				timestamp: String(v.createdAt),
				dateFormatted: formatIndianDate(String(v.createdAt)),
				to: `/vehicles/${encodeURIComponent(id)}`,
			});
		}
		if (v.updatedAt && v.updatedAt !== v.createdAt) {
			const isSold = v.availability === "Sold";
			events.push({
				id: `veh-upd-${id}-${String(v.updatedAt)}`,
				category: isSold ? "Vehicle marked Sold" : "Vehicle updated",
				summary: isSold
					? `${label} (${id}) marked as Sold`
					: `${label} (${id}) details updated`,
				timestamp: String(v.updatedAt),
				dateFormatted: formatIndianDate(String(v.updatedAt)),
				to: `/vehicles/${encodeURIComponent(id)}`,
			});
		}
	}

	const sellRaw = extractCollection(sellPayload, ["items", "requests"]);
	for (const raw of sellRaw) {
		const req = normalizeSellRequestRecord(raw);
		if (!req) continue;
		const vehicleTitle =
			[req.vehicle.brand, req.vehicle.model].filter(Boolean).join(" ") || req.id;
		if (req.verifiedAt) {
			events.push({
				id: `req-ver-${req.id}`,
				category: "Sell request verified",
				summary: `${req.requestType} request for ${vehicleTitle} (${req.customer.name}) verified`,
				timestamp: req.verifiedAt,
				dateFormatted: formatIndianDate(req.verifiedAt),
				to: `/sell-requests/${encodeURIComponent(req.id)}`,
			});
		}
		if (
			req.linkedVehicleId ||
			req.status === "Converted to Inventory" ||
			req.status === "Vehicle Added"
		) {
			const convertedEntry = (req.updateHistory || []).find(
				(h) =>
					h.action === "Converted to Inventory" ||
					h.action === "Vehicle Added",
			);
			const ts = convertedEntry?.timestamp || req.updatedAt || req.submittedAt;
			if (ts) {
				events.push({
					id: `req-conv-${req.id}`,
					category: "Request converted to inventory",
					summary: `${vehicleTitle} converted to inventory${req.linkedVehicleId ? ` (${req.linkedVehicleId})` : ""}`,
					timestamp: ts,
					dateFormatted: formatIndianDate(ts),
					to: req.linkedVehicleId
						? `/vehicles/${encodeURIComponent(req.linkedVehicleId)}`
						: `/sell-requests/${encodeURIComponent(req.id)}`,
				});
			}
		}
	}

	const financeItems = extractCollection(financePayload, ["items"]);
	for (const fin of financeItems) {
		const id = String(fin.id ?? "");
		if (fin.submittedAt) {
			events.push({
				id: `fin-sub-${id}`,
				category: "Finance enquiry submitted",
				summary: `${String(fin.customerName || "Customer")} — ${String(fin.carLabel || "General finance enquiry")}`,
				timestamp: String(fin.submittedAt),
				dateFormatted: formatIndianDate(String(fin.submittedAt)),
				to: `/finance-enquiries/${encodeURIComponent(id)}`,
			});
		}
		if (fin.updatedAt && fin.updatedAt !== fin.submittedAt) {
			events.push({
				id: `fin-upd-${id}-${String(fin.updatedAt)}`,
				category: "Finance enquiry updated",
				summary: `${String(fin.customerName || "Customer")} — eligibility: ${String(fin.eligibilityStatus || "Updated")}`,
				timestamp: String(fin.updatedAt),
				dateFormatted: formatIndianDate(String(fin.updatedAt)),
				to: `/finance-enquiries/${encodeURIComponent(id)}`,
			});
		}
	}

	const buyItems = extractCollection(buyPayload, ["items"]);
	for (const buy of buyItems) {
		const id = String(buy.id ?? "");
		if (buy.submittedAt) {
			events.push({
				id: `buy-sub-${id}`,
				category: "Buy request submitted",
				summary: `${String(buy.customerName || "Customer")} — ${String(buy.vehicleLabel || buy.vehicleId || "Vehicle")}`,
				timestamp: String(buy.submittedAt),
				dateFormatted: formatIndianDate(String(buy.submittedAt)),
				to: `/buy-requests/${encodeURIComponent(id)}`,
			});
		}
		if (buy.updatedAt && buy.updatedAt !== buy.submittedAt) {
			events.push({
				id: `buy-upd-${id}-${String(buy.updatedAt)}`,
				category: "Buy request updated",
				summary: `${String(buy.customerName || "Customer")} — status: ${String(buy.status || "Updated")}`,
				timestamp: String(buy.updatedAt),
				dateFormatted: formatIndianDate(String(buy.updatedAt)),
				to: `/buy-requests/${encodeURIComponent(id)}`,
			});
		}
	}

	return events
		.filter((e) => Boolean(e.timestamp))
		.sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)))
		.slice(0, limit);
}
