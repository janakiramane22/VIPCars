import { useMemo } from "react";
import { useAuth, usePermission } from "../app/auth/useAuth";
import type { FormOptionItem } from "../types/settings";
import { useApiRequest } from "./useApiRequest";

export interface FallbackFormOptionsMap {
	fuelTypes: FormOptionItem<string>[];
	transmissions: FormOptionItem<string>[];
	bodyTypes: FormOptionItem<string>[];
	internalNoteActivityTypes: FormOptionItem<string>[];
	[key: string]: FormOptionItem<string | number>[] | undefined;
}

export const FALLBACK_FORM_OPTIONS: FallbackFormOptionsMap = {
	fuelTypes: [
		{ value: "petrol", label: "Petrol", labelTa: "பெட்ரோல்", enabled: true, order: 1 },
		{ value: "diesel", label: "Diesel", labelTa: "டீசல்", enabled: true, order: 2 },
		{ value: "electric", label: "Electric", labelTa: "மின்சாரம்", enabled: true, order: 3 },
		{ value: "hybrid", label: "Hybrid", labelTa: "ஹைப்ரிட்", enabled: true, order: 4 },
		{ value: "cng", label: "CNG", labelTa: "CNG", enabled: true, order: 5 },
	],
	transmissions: [
		{ value: "manual", label: "Manual", labelTa: "மேனுவல்", enabled: true, order: 1 },
		{ value: "automatic", label: "Automatic", labelTa: "ஆட்டோமேட்டிக்", enabled: true, order: 2 },
		{ value: "amt", label: "AMT", labelTa: "AMT", enabled: true, order: 3 },
		{ value: "cvt", label: "CVT", labelTa: "CVT", enabled: true, order: 4 },
		{ value: "dct", label: "DCT", labelTa: "DCT", enabled: true, order: 5 },
	],
	bodyTypes: [
		{ value: "hatchback", label: "Hatchback", labelTa: "Hatchback", enabled: true, order: 1 },
		{ value: "sedan", label: "Sedan", labelTa: "Sedan", enabled: true, order: 2 },
		{ value: "compact-suv", label: "Compact SUV", labelTa: "Compact SUV", enabled: true, order: 3 },
		{ value: "suv", label: "SUV", labelTa: "SUV", enabled: true, order: 4 },
		{ value: "mpv", label: "MPV", labelTa: "MPV", enabled: true, order: 5 },
		{ value: "luxury-suv", label: "Luxury SUV", labelTa: "Luxury SUV", enabled: true, order: 6 },
	],
	internalNoteActivityTypes: [
		{ value: "customer-requirement", label: "Customer Requirement", labelTa: "Customer Requirement", enabled: true, order: 1 },
		{ value: "phone-call", label: "Phone Call", labelTa: "Phone Call", enabled: true, order: 2 },
		{ value: "whatsapp-discussion", label: "WhatsApp Discussion", labelTa: "WhatsApp Discussion", enabled: true, order: 3 },
		{ value: "vehicle-inspection", label: "Vehicle Inspection", labelTa: "Vehicle Inspection", enabled: true, order: 4 },
		{ value: "finance-discussion", label: "Finance Discussion", labelTa: "Finance Discussion", enabled: true, order: 5 },
		{ value: "internal-review", label: "Internal Review", labelTa: "Internal Review", enabled: true, order: 6 },
		{ value: "valuation-discussion", label: "Valuation Discussion", labelTa: "Valuation Discussion", enabled: true, order: 7 },
		{ value: "other", label: "Other", labelTa: "Other", enabled: true, order: 8 },
	],
};

function normalizeText(raw: unknown): string {
	return String(raw ?? "")
		.trim()
		.replace(/\s+/g, " ");
}

function getOptionLabel(opt: Partial<FormOptionItem<string | number>> & { labelEn?: string }): string {
	return normalizeText(opt?.label ?? opt?.labelEn ?? opt?.value ?? "");
}

/**
 * Resolves a stored human-readable or canonical value against configured options.
 * Preserves unknown/legacy non-empty values so historical data is never silently dropped.
 */
export function resolveCompatibleOptionValue(
	options: FormOptionItem<string | number>[] | undefined,
	rawValue: unknown,
	defaultValue = "",
): string {
	const cleaned = normalizeText(rawValue);
	if (!cleaned) return defaultValue;
	const lower = cleaned.toLowerCase();
	const list = Array.isArray(options) ? options : [];
	const matched = list.find(
		(opt) =>
			String(opt.value ?? "").toLowerCase() === lower ||
			getOptionLabel(opt).toLowerCase() === lower ||
			normalizeText(opt.labelTa).toLowerCase() === lower,
	);
	return matched ? getOptionLabel(matched) : cleaned;
}

export interface BuildDynamicSelectOptionsParams {
	configuredOptions?: FormOptionItem<string | number>[];
	fallbackOptions?: FormOptionItem<string | number>[];
	currentValue?: string;
	includeEmptyLabel?: string | null;
	preserveCurrentValue?: boolean;
}

export interface DynamicSelectOption {
	value: string;
	label: string;
	canonicalValue?: string | number;
}

export function buildDynamicSelectOptions({
	configuredOptions,
	fallbackOptions,
	currentValue = "",
	includeEmptyLabel = null,
	preserveCurrentValue = false,
}: BuildDynamicSelectOptionsParams): DynamicSelectOption[] {
	const allOptions =
		Array.isArray(configuredOptions) && configuredOptions.length > 0
			? configuredOptions
			: fallbackOptions || [];

	const enabledOptions = [...allOptions]
		.filter((opt) => opt && opt.enabled !== false)
		.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

	const selectOptions: DynamicSelectOption[] = enabledOptions.map((opt) => {
		const resolvedLabel = getOptionLabel(opt);
		return {
			value: resolvedLabel,
			label: resolvedLabel,
			canonicalValue: opt.value,
		};
	});

	const currentClean = normalizeText(currentValue);
	if (preserveCurrentValue && currentClean) {
		const lowerCurrent = currentClean.toLowerCase();
		const alreadyEnabled = enabledOptions.some(
			(opt) =>
				getOptionLabel(opt).toLowerCase() === lowerCurrent ||
				String(opt.value ?? "").toLowerCase() === lowerCurrent,
		);
		if (!alreadyEnabled) {
			const disabledMatch = allOptions.find(
				(opt) =>
					opt.enabled === false &&
					(getOptionLabel(opt).toLowerCase() === lowerCurrent ||
						String(opt.value ?? "").toLowerCase() === lowerCurrent),
			);
			const preservedLabel = disabledMatch
				? `${getOptionLabel(disabledMatch)} (Disabled)`
				: `${currentClean} (Legacy)`;
			selectOptions.push({
				value: currentClean,
				label: preservedLabel,
				canonicalValue: disabledMatch?.value ?? currentClean,
			});
		}
	}

	if (includeEmptyLabel !== null && includeEmptyLabel !== undefined) {
		return [{ label: includeEmptyLabel, value: "" }, ...selectOptions];
	}

	return selectOptions;
}

export function useFormOptions({
	scope = "public",
	enabled = true,
}: { scope?: "public" | "admin"; enabled?: boolean } = {}) {
	const { isBackendConnected, user } = useAuth();
	const hasSettingsView = usePermission("settings.view");
	const canViewSettings = Boolean(user && hasSettingsView);

	const endpoint =
		scope === "admin"
			? "/api/admin/settings/form-options"
			: canViewSettings
				? "/api/admin/settings/form-options"
				: "/api/public/form-options";

	const shouldFetch =
		Boolean(enabled) &&
		isBackendConnected &&
		(scope === "public" || canViewSettings);

	const request = useApiRequest<Partial<FallbackFormOptionsMap>>(endpoint, {
		enabled: shouldFetch,
	});

	const formOptions = useMemo<FallbackFormOptionsMap>(() => {
		if (shouldFetch && request.status === "success" && request.data) {
			return {
				...FALLBACK_FORM_OPTIONS,
				...request.data,
			};
		}
		return FALLBACK_FORM_OPTIONS;
	}, [shouldFetch, request.status, request.data]);

	return {
		formOptions,
		status: request.status,
		isLoading: request.isLoading,
		error: request.error,
		refetch: request.refetch,
	};
}
