export interface VehicleFilterState {
	search: string;
	availability: string;
	brand: string;
	year: string;
	priceRange: string;
}

export const DEFAULT_VEHICLE_FILTERS: VehicleFilterState = {
	search: "",
	availability: "All",
	brand: "All",
	year: "All",
	priceRange: "All",
};
