import type { BadgeVariant } from "../../../types/common";
import type { TestimonialRecord, TestimonialStatus } from "../../../types/testimonial";
import { resolveAdminAssetUrl } from "../../../utils/assetUrl";
import type { TestimonialFilterState } from "../types";

export interface NormalizedTestimonial extends Omit<TestimonialRecord, "createdAt" | "updatedAt"> {
	purchaseDate: string;
	rating?: number;
	createdAt: string | null;
	updatedAt: string | null;
}

export function getTestimonialStatusBadgeVariant(status?: string): BadgeVariant {
	switch (status) {
		case "Published":
			return "success";
		case "Unpublished":
			return "primary";
		case "Draft":
		default:
			return "neutral";
	}
}

function toFiniteNumber(value: unknown): number | null {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function extractTestimonialCollection(payload: unknown): Record<string, unknown>[] {
	if (Array.isArray(payload)) return payload as Record<string, unknown>[];
	if (!payload || typeof payload !== "object") return [];
	const obj = payload as Record<string, unknown>;
	if (Array.isArray(obj.items)) return obj.items as Record<string, unknown>[];
	if (Array.isArray(obj.testimonials)) return obj.testimonials as Record<string, unknown>[];
	return [];
}

export function extractTestimonialSummaryCounts(payload: unknown) {
	if (Array.isArray(payload)) {
		const list = payload as Array<{ status?: string }>;
		return {
			total: list.length,
			published: list.filter((r) => r.status === "Published").length,
			draft: list.filter((r) => r.status === "Draft").length,
			unpublished: list.filter((r) => r.status === "Unpublished").length,
		};
	}

	if (!payload || typeof payload !== "object") {
		return {
			total: null,
			published: null,
			draft: null,
			unpublished: null,
		};
	}

	const obj = payload as Record<string, unknown>;
	const summary = ((obj.summary ?? obj.counts) || {}) as Record<string, unknown>;
	const pagination = (obj.pagination || {}) as Record<string, unknown>;
	const meta = (obj.meta || {}) as Record<string, unknown>;

	const total =
		toFiniteNumber(summary.total) ??
		toFiniteNumber(summary.totalTestimonials) ??
		toFiniteNumber(obj.total) ??
		toFiniteNumber(obj.totalCount) ??
		toFiniteNumber(pagination.total) ??
		toFiniteNumber(meta.total) ??
		null;
	const published =
		toFiniteNumber(summary.published) ??
		toFiniteNumber(summary.publishedCount) ??
		null;
	const draft =
		toFiniteNumber(summary.draft) ?? toFiniteNumber(summary.draftCount) ?? null;
	const unpublished =
		toFiniteNumber(summary.unpublished) ??
		toFiniteNumber(summary.unpublishedCount) ??
		null;

	return { total, published, draft, unpublished };
}

export function normalizeTestimonialRecord(raw: unknown): NormalizedTestimonial | null {
	if (!raw || typeof raw !== "object") return null;
	const obj = raw as Record<string, unknown>;
	return {
		id: String(obj.id ?? ""),
		customerName: String(obj.customerName ?? ""),
		photoUrl: obj.photoUrl ? resolveAdminAssetUrl(String(obj.photoUrl)) : null,
		vehiclePurchased: String(obj.vehiclePurchased ?? ""),
		vehicleModel: String(obj.vehicleModel ?? ""),
		purchaseDate: String(obj.purchaseDate ?? ""),
		title: String(obj.title ?? ""),
		content: String(obj.content ?? ""),
		rating:
			typeof obj.rating === "number" && Number.isFinite(obj.rating)
				? obj.rating
				: undefined,
		language: obj.language === "ta" ? "ta" : "en",
		status: (String(obj.status ?? "Draft") as TestimonialStatus),
		customerConsentConfirmed: Boolean(obj.customerConsentConfirmed),
		createdAt: (obj.createdAt as string | null | undefined) ?? null,
		updatedAt: (obj.updatedAt as string | null | undefined) ?? null,
	};
}

export function filterTestimonials(
	records: NormalizedTestimonial[],
	filters: TestimonialFilterState,
): NormalizedTestimonial[] {
	const query = filters.search.trim().toLowerCase();
	return records.filter((item) => {
		if (query && !item.customerName.toLowerCase().includes(query)) {
			return false;
		}
		if (filters.status !== "All" && item.status !== filters.status) {
			return false;
		}
		if (filters.rating !== "All") {
			if (filters.rating === "unrated") {
				if (item.rating !== undefined) return false;
			} else if (filters.rating === "5") {
				if (item.rating !== 5) return false;
			} else if (filters.rating === "4+") {
				if (item.rating === undefined || item.rating < 4) return false;
			} else if (filters.rating === "3+") {
				if (item.rating === undefined || item.rating < 3) return false;
			}
		}
		return true;
	});
}
