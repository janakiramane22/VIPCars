import type { MediaImage } from "./media";

export type VehicleAvailability = "Available" | "Reserved" | "Sold";

export interface PrivateSellerDetails {
	sellerName?: string;
	sellerPhone?: string;
	sellerEmail?: string;
	purchasePriceInr?: number | null;
	notes?: string;
}

export interface VehicleRecord {
	id: string;
	vehicleId?: string;
	make: string;
	model: string;
	variant?: string;
	manufacturingYear?: number | null;
	fuelType?: string;
	transmission?: string;
	kilometresDriven?: number | null;
	ownersCount?: number | null;
	colour?: string;
	bodyType?: string;
	registrationLocation?: string;
	sellingPriceInr: number;
	availability: VehicleAvailability;
	isMechanicVerified?: boolean;
	description?: string;
	additionalNotes?: string;
	images?: MediaImage[];
	privateSeller?: PrivateSellerDetails | null;
	sourceSellRequestId?: string | null;
	createdAt?: string;
	updatedAt?: string;
}

export interface VehicleSummaryCounts {
	totalVehicles: number | null;
	availableVehicles: number | null;
	reservedVehicles: number | null;
	soldVehicles: number | null;
}
