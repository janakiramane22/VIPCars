import type { MediaImage } from "../../../types/media";
import type { PrivateSellerDetails, VehicleAvailability, VehicleRecord } from "../../../types/vehicle";
import { resolveAdminAssetUrl } from "../../../utils/assetUrl";
import type { VehicleFilterState } from "../types";

const inrFormatter = new Intl.NumberFormat("en-IN", {
	style: "currency",
	currency: "INR",
	maximumFractionDigits: 0,
});

export function formatInr(amount: number): string {
	return inrFormatter.format(amount);
}

function toFiniteNumber(value: unknown): number | null {
	return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export interface AdminPriceRange {
	id: string;
	label: string;
	min?: number | null;
	max?: number | null;
	order?: number;
}

export interface NormalizedVehicle extends Omit<VehicleRecord, "sellingPriceInr" | "manufacturingYear" | "kilometresDriven" | "ownersCount" | "images"> {
	registrationYear: string | number;
	sellingPriceInr: number | string;
	originalPriceInr: number | string;
	manufacturingYear: number | string;
	kilometresDriven: number | string;
	ownersCount: number | string;
	images: MediaImage[];
}

export function extractVehicleCollection(payload: unknown): Record<string, unknown>[] {
	if (Array.isArray(payload)) return payload as Record<string, unknown>[];
	if (!payload || typeof payload !== "object") return [];
	const obj = payload as Record<string, unknown>;
	if (Array.isArray(obj.items)) return obj.items as Record<string, unknown>[];
	if (Array.isArray(obj.vehicles)) return obj.vehicles as Record<string, unknown>[];
	return [];
}

export function extractVehicleInventorySummary(payload: unknown) {
	if (Array.isArray(payload)) {
		const list = payload as Array<{ availability?: string; status?: string }>;
		return {
			total: list.length,
			available: list.filter(
				(v) => (v.availability ?? v.status) === "Available",
			).length,
			reserved: list.filter(
				(v) => (v.availability ?? v.status) === "Reserved",
			).length,
			sold: list.filter((v) => (v.availability ?? v.status) === "Sold").length,
		};
	}

	if (!payload || typeof payload !== "object") {
		return { total: null, available: null, reserved: null, sold: null };
	}

	const obj = payload as Record<string, unknown>;
	const summary = ((obj.summary ?? obj.counts) || {}) as Record<string, unknown>;
	const pagination = (obj.pagination || {}) as Record<string, unknown>;
	const meta = (obj.meta || {}) as Record<string, unknown>;

	const total =
		toFiniteNumber(summary.totalVehicles) ??
		toFiniteNumber(summary.total) ??
		toFiniteNumber(obj.total) ??
		toFiniteNumber(obj.totalCount) ??
		toFiniteNumber(pagination.total) ??
		toFiniteNumber(meta.total) ??
		null;
	const available =
		toFiniteNumber(summary.availableVehicles) ??
		toFiniteNumber(summary.available) ??
		null;
	const reserved =
		toFiniteNumber(summary.reservedVehicles) ??
		toFiniteNumber(summary.reserved) ??
		null;
	const sold =
		toFiniteNumber(summary.soldVehicles) ?? toFiniteNumber(summary.sold) ?? null;

	return { total, available, reserved, sold };
}

export function normalizeVehicleRecord(raw: unknown): NormalizedVehicle | null {
	if (!raw || typeof raw !== "object") return null;
	const obj = raw as Record<string, unknown>;
	const id = String(obj.id ?? obj.vehicleId ?? "");
	const imagesRaw = Array.isArray(obj.images)
		? (obj.images as Array<Record<string, unknown>>)
		: [];

	return {
		id,
		vehicleId: String(obj.vehicleId ?? obj.id ?? ""),
		make: String(obj.make ?? ""),
		model: String(obj.model ?? ""),
		variant: String(obj.variant ?? ""),
		manufacturingYear: (obj.manufacturingYear ?? obj.year ?? "") as number | string,
		registrationYear: (obj.registrationYear ?? obj.manufacturingYear ?? "") as number | string,
		fuelType: String(obj.fuelType ?? "Petrol"),
		transmission: String(obj.transmission ?? "Manual"),
		bodyType: String(obj.bodyType ?? ""),
		kilometresDriven: (obj.kilometresDriven ?? "") as number | string,
		ownersCount: (obj.ownersCount ?? 1) as number | string,
		colour: String(obj.colour ?? ""),
		registrationLocation: String(obj.registrationLocation ?? ""),
		sellingPriceInr: (obj.sellingPriceInr ?? obj.price ?? "") as number | string,
		originalPriceInr: (obj.originalPriceInr ?? "") as number | string,
		description: String(obj.description ?? ""),
		additionalNotes: String(obj.additionalNotes ?? ""),
		availability: String(obj.availability ?? obj.status ?? "Available") as VehicleAvailability,
		isMechanicVerified: obj.isMechanicVerified === true,
		sourceSellRequestId: (obj.sourceSellRequestId as string | null | undefined) ?? null,
		privateSeller: (obj.privateSeller as PrivateSellerDetails | null | undefined) ?? null,
		createdAt: (obj.createdAt ?? obj.addedAt ?? undefined) as string | undefined,
		updatedAt: (obj.updatedAt as string | undefined) ?? undefined,
		images: imagesRaw.map((img) => ({
			...img,
			id: typeof img.id === "string" ? img.id : undefined,
			name: typeof img.name === "string" ? img.name : undefined,
			url: resolveAdminAssetUrl(img?.url as string | undefined),
		})),
	};
}

export const DEFAULT_ADMIN_PRICE_RANGES: AdminPriceRange[] = [
	{ id: "price-under-8", label: "Under ₹8 Lakh", min: 0, max: 8 },
	{ id: "price-8-12", label: "₹8 – ₹12 Lakh", min: 8, max: 12 },
	{ id: "price-12-18", label: "₹12 – ₹18 Lakh", min: 12, max: 18 },
	{ id: "price-above-18", label: "Above ₹18 Lakh", min: 18, max: null },
];

function matchesPriceRange(
	priceInr: number | string,
	priceRangeId: string,
	priceRanges: AdminPriceRange[] = DEFAULT_ADMIN_PRICE_RANGES,
): boolean {
	if (!priceRangeId || priceRangeId === "All") return true;
	const target = (priceRanges || []).find((r) => r.id === priceRangeId);
	if (!target) return true;
	const price = Number(priceInr);
	if (Number.isNaN(price) || price <= 0) return false;
	const lakhs = price / 100000;
	const lowerOk =
		target.min === null || target.min === undefined
			? true
			: lakhs >= Number(target.min);
	const upperOk =
		target.max === null || target.max === undefined
			? true
			: lakhs < Number(target.max);
	return lowerOk && upperOk;
}

export function filterVehicles(
	vehicles: NormalizedVehicle[],
	filters: VehicleFilterState,
	priceRanges: AdminPriceRange[] = DEFAULT_ADMIN_PRICE_RANGES,
): NormalizedVehicle[] {
	const query = filters.search.trim().toLowerCase();
	return vehicles.filter((vehicle) => {
		if (query) {
			const fullName = `${vehicle.make} ${vehicle.model} ${vehicle.variant ?? ""}`.toLowerCase();
			const matchesQuery =
				fullName.includes(query) ||
				vehicle.id.toLowerCase().includes(query) ||
				vehicle.make.toLowerCase().includes(query) ||
				vehicle.model.toLowerCase().includes(query);
			if (!matchesQuery) return false;
		}
		if (
			filters.availability !== "All" &&
			vehicle.availability !== filters.availability
		) {
			return false;
		}
		if (filters.brand !== "All" && vehicle.make !== filters.brand) {
			return false;
		}
		if (
			filters.year !== "All" &&
			String(vehicle.manufacturingYear) !== filters.year
		) {
			return false;
		}
		if (
			!matchesPriceRange(vehicle.sellingPriceInr, filters.priceRange, priceRanges)
		) {
			return false;
		}
		return true;
	});
}
