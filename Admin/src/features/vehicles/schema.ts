import type { SelectOption } from "../../types/common";
import { VEHICLE_ID_REGEX } from "../../utils/validation";

const CURRENT_YEAR = new Date().getFullYear();

export { VEHICLE_ID_REGEX };

export const FUEL_TYPE_OPTIONS: SelectOption[] = [
	{ label: "Petrol", value: "Petrol" },
	{ label: "Diesel", value: "Diesel" },
	{ label: "Electric", value: "Electric" },
	{ label: "Hybrid", value: "Hybrid" },
	{ label: "CNG", value: "CNG" },
];

export const TRANSMISSION_OPTIONS: SelectOption[] = [
	{ label: "Manual", value: "Manual" },
	{ label: "Automatic", value: "Automatic" },
	{ label: "AMT", value: "AMT" },
	{ label: "CVT", value: "CVT" },
	{ label: "DCT", value: "DCT" },
];

export const BODY_TYPE_OPTIONS: SelectOption[] = [
	{ label: "Hatchback", value: "Hatchback" },
	{ label: "Sedan", value: "Sedan" },
	{ label: "Compact SUV", value: "Compact SUV" },
	{ label: "SUV", value: "SUV" },
	{ label: "MPV", value: "MPV" },
	{ label: "Luxury SUV", value: "Luxury SUV" },
];

export const AVAILABILITY_OPTIONS: SelectOption[] = [
	{ label: "Available", value: "Available" },
	{ label: "Reserved", value: "Reserved" },
	{ label: "Sold", value: "Sold" },
];

export interface VehicleFormValues {
	make?: string;
	model?: string;
	variant?: string;
	vehicleId?: string;
	manufacturingYear?: string | number | null;
	registrationYear?: string | number | null;
	kilometresDriven?: string | number | null;
	ownersCount?: string | number | null;
	colour?: string;
	registrationLocation?: string;
	sellingPriceInr?: string | number | null;
	originalPriceInr?: string | number | null;
	description?: string;
	fuelType?: string;
	transmission?: string;
	bodyType?: string;
	availability?: string;
	isMechanicVerified?: boolean;
	additionalNotes?: string;
}

export type VehicleFormErrors = Partial<Record<keyof VehicleFormValues, string>>;

export function validateVehicleForm(values: VehicleFormValues): {
	valid: boolean;
	errors: VehicleFormErrors;
} {
	const errors: VehicleFormErrors = {};
	const make = String(values.make ?? "").trim();
	const model = String(values.model ?? "").trim();
	const variant = String(values.variant ?? "").trim();
	const vehicleId = String(values.vehicleId ?? "").trim().toUpperCase();
	const colour = String(values.colour ?? "").trim();
	const registrationLocation = String(values.registrationLocation ?? "").trim();
	const description = String(values.description ?? "").trim();

	if (!make) errors.make = "Vehicle make is required.";
	if (!model) errors.model = "Model is required.";
	if (!variant) errors.variant = "Variant is required.";

	const mfgYear = Number(values.manufacturingYear);
	if (!values.manufacturingYear || !Number.isInteger(mfgYear)) {
		errors.manufacturingYear = "Enter a valid manufacturing year.";
	} else if (mfgYear < 1980) {
		errors.manufacturingYear = "Year must be 1980 or later.";
	} else if (mfgYear > CURRENT_YEAR + 1) {
		errors.manufacturingYear = `Year cannot exceed ${CURRENT_YEAR + 1}.`;
	}

	const regYear = Number(values.registrationYear);
	if (!values.registrationYear || !Number.isInteger(regYear)) {
		errors.registrationYear = "Enter a valid registration year.";
	} else if (regYear < 1980) {
		errors.registrationYear = "Year must be 1980 or later.";
	} else if (regYear > CURRENT_YEAR + 1) {
		errors.registrationYear = `Year cannot exceed ${CURRENT_YEAR + 1}.`;
	} else if (Number.isInteger(mfgYear) && regYear < mfgYear) {
		errors.registrationYear =
			"Registration year cannot be earlier than manufacturing year.";
	}

	if (!VEHICLE_ID_REGEX.test(vehicleId)) {
		errors.vehicleId =
			"Use format VIP-[MODEL]-[COLOUR]-[NUMBER] (e.g. VIP-NEX-WHT-01).";
	}

	const km = Number(values.kilometresDriven);
	if (
		values.kilometresDriven === "" ||
		values.kilometresDriven === undefined ||
		values.kilometresDriven === null ||
		!Number.isInteger(km)
	) {
		errors.kilometresDriven = "Enter kilometres driven.";
	} else if (km < 0) {
		errors.kilometresDriven = "Kilometres driven cannot be negative.";
	}

	const owners = Number(values.ownersCount);
	if (!values.ownersCount || !Number.isInteger(owners) || owners < 1) {
		errors.ownersCount = "At least 1 owner is required.";
	} else if (owners > 15) {
		errors.ownersCount = "Enter a valid owner count.";
	}

	if (!colour) errors.colour = "Colour is required.";
	if (!registrationLocation) {
		errors.registrationLocation = "Registration location is required.";
	}

	const sellingPrice = Number(values.sellingPriceInr);
	if (!values.sellingPriceInr || Number.isNaN(sellingPrice) || sellingPrice <= 0) {
		errors.sellingPriceInr = "Selling price must be greater than zero.";
	}

	if (
		values.originalPriceInr !== "" &&
		values.originalPriceInr !== undefined &&
		values.originalPriceInr !== null
	) {
		const origPrice = Number(values.originalPriceInr);
		if (Number.isNaN(origPrice) || origPrice <= 0) {
			errors.originalPriceInr = "Must be greater than zero.";
		}
	}

	if (description.length < 10) {
		errors.description =
			"Provide a brief vehicle description (at least 10 characters).";
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}
