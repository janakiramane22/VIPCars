import { PUBLIC_API_BASE_URL } from "./publicVehicleApi";

export type PublicFormOption<T extends string | number = string | number> = {
  value: T;
  label: string;
  labelTa: string;
  order: number;
};

export type PublicFormOptionsResponse = {
  updatedAt?: string;
  fuelTypes: PublicFormOption<string>[];
  transmissions: PublicFormOption<string>[];
  bodyTypes: PublicFormOption<string>[];
  vehicleCategories: PublicFormOption<string>[];
  vehicleConditions: PublicFormOption<string>[];
  financeTenures: PublicFormOption<number>[];
  financeRates: PublicFormOption<number>[];
  employmentTypes: PublicFormOption<string>[];
  incomeRanges: PublicFormOption<string>[];
};

export type PublicFormOptionCategory = keyof Omit<PublicFormOptionsResponse, "updatedAt">;

export type SelectChoice = {
  value: string;
  label: string;
  canonicalValue: string;
  isUnavailable?: boolean;
};

export const FALLBACK_PUBLIC_FORM_OPTIONS: PublicFormOptionsResponse = {
  fuelTypes: [
    { value: "petrol", label: "Petrol", labelTa: "பெட்ரோல்", order: 1 },
    { value: "diesel", label: "Diesel", labelTa: "டீசல்", order: 2 },
    { value: "electric", label: "Electric", labelTa: "மின்சாரம்", order: 3 },
    { value: "hybrid", label: "Hybrid", labelTa: "ஹைப்ரிட்", order: 4 },
    { value: "cng", label: "CNG", labelTa: "CNG", order: 5 },
  ],
  transmissions: [
    { value: "manual", label: "Manual", labelTa: "மேனுவல்", order: 1 },
    { value: "automatic", label: "Automatic", labelTa: "ஆட்டோமேட்டிக்", order: 2 },
    { value: "amt", label: "AMT", labelTa: "AMT", order: 3 },
    { value: "cvt", label: "CVT", labelTa: "CVT", order: 4 },
    { value: "dct", label: "DCT", labelTa: "DCT", order: 5 },
  ],
  bodyTypes: [
    { value: "hatchback", label: "Hatchback", labelTa: "Hatchback", order: 1 },
    { value: "sedan", label: "Sedan", labelTa: "Sedan", order: 2 },
    { value: "compact-suv", label: "Compact SUV", labelTa: "Compact SUV", order: 3 },
    { value: "suv", label: "SUV", labelTa: "SUV", order: 4 },
    { value: "mpv", label: "MPV", labelTa: "MPV", order: 5 },
    { value: "luxury-suv", label: "Luxury SUV", labelTa: "Luxury SUV", order: 6 },
  ],
  vehicleCategories: [
    {
      value: "passenger-car",
      label: "Passenger Car (Hatchback / Sedan / SUV)",
      labelTa: "பயணிகள் கார் (Hatchback / Sedan / SUV)",
      order: 1,
    },
    { value: "luxury-car", label: "Luxury Car", labelTa: "சொகுசு கார்", order: 2 },
    {
      value: "commercial-goods-2w",
      label: "Commercial / Goods / 2-Wheeler",
      labelTa: "வணிக / சரக்கு / இருசக்கர வாகனம்",
      order: 3,
    },
  ],
  vehicleConditions: [
    {
      value: "excellent",
      label: "Excellent — well maintained, no major issues",
      labelTa: "சிறந்தது — நன்கு பராமரிக்கப்பட்டது",
      order: 1,
    },
    {
      value: "good",
      label: "Good — normal wear for age",
      labelTa: "நல்லது — வயதுக்கேற்ற சாதாரண நிலை",
      order: 2,
    },
    {
      value: "fair",
      label: "Fair — minor body or mechanical work needed",
      labelTa: "சுமார் — சிறிய பழுதுபார்ப்பு தேவை",
      order: 3,
    },
    {
      value: "needs-repair",
      label: "Needs Repair",
      labelTa: "பழுதுபார்ப்பு தேவை",
      order: 4,
    },
  ],
  financeTenures: [
    { value: 24, label: "24 months (2 years)", labelTa: "24 மாதங்கள் (2 ஆண்டுகள்)", order: 1 },
    { value: 36, label: "36 months (3 years)", labelTa: "36 மாதங்கள் (3 ஆண்டுகள்)", order: 2 },
    { value: 48, label: "48 months (4 years)", labelTa: "48 மாதங்கள் (4 ஆண்டுகள்)", order: 3 },
    { value: 60, label: "60 months (5 years)", labelTa: "60 மாதங்கள் (5 ஆண்டுகள்)", order: 4 },
  ],
  financeRates: [
    { value: 9.5, label: "9.5% p.a. (Illustrative)", labelTa: "9.5% ஆண்டுக்கு (உத்தேசம்)", order: 1 },
    { value: 11.5, label: "11.5% p.a. (Illustrative)", labelTa: "11.5% ஆண்டுக்கு (உத்தேசம்)", order: 2 },
    { value: 13.5, label: "13.5% p.a. (Illustrative)", labelTa: "13.5% ஆண்டுக்கு (உத்தேசம்)", order: 3 },
    { value: 15.0, label: "15.0% p.a. (Illustrative)", labelTa: "15.0% ஆண்டுக்கு (உத்தேசம்)", order: 4 },
  ],
  employmentTypes: [
    { value: "salaried", label: "Salaried", labelTa: "மாத சம்பளம்", order: 1 },
    {
      value: "self-employed",
      label: "Self-Employed / Business",
      labelTa: "சுயதொழில் / வணிகம்",
      order: 2,
    },
    { value: "other", label: "Other", labelTa: "மற்றவை", order: 3 },
  ],
  incomeRanges: [
    { value: "25k-50k", label: "₹25,000 – ₹50,000", labelTa: "₹25,000 – ₹50,000", order: 1 },
    { value: "50k-1l", label: "₹50,000 – ₹1,00,000", labelTa: "₹50,000 – ₹1,00,000", order: 2 },
    { value: "above-1l", label: "Above ₹1,00,000", labelTa: "₹1,00,000-க்கு மேல்", order: 3 },
  ],
};

const LEGACY_CONDITION_SUBMIT_VALUES: Record<string, string> = {
  excellent: "Excellent",
  good: "Good",
  fair: "Fair",
  "needs-repair": "Needs Repair",
};

function isExchangeOption(option: PublicFormOption): boolean {
  const valueStr = String(option.value ?? "").toLowerCase();
  const labelStr = String(option.label ?? "").toLowerCase();
  return valueStr.includes("exchange") || labelStr.includes("exchange");
}

function normalizeCategoryOptions<T extends string | number>(
  rawList: unknown,
  fallbackList: PublicFormOption<T>[],
  category: PublicFormOptionCategory,
): PublicFormOption<T>[] {
  if (!Array.isArray(rawList)) {
    return fallbackList;
  }

  return rawList
    .filter((item): item is PublicFormOption<T> => {
      if (!item || typeof item !== "object") return false;
      const opt = item as Record<string, unknown>;
      if (opt.enabled === false) return false;
      if (opt.value === undefined || opt.value === null || opt.value === "") return false;
      if (typeof opt.label !== "string" || !opt.label.trim()) return false;
      if (category === "vehicleCategories" && isExchangeOption(opt as unknown as PublicFormOption)) {
        return false;
      }
      return true;
    })
    .map((opt, idx) => ({
      value: opt.value,
      label: String(opt.label).trim(),
      labelTa: typeof opt.labelTa === "string" && opt.labelTa.trim() ? opt.labelTa.trim() : String(opt.label).trim(),
      order: typeof opt.order === "number" && Number.isFinite(opt.order) ? opt.order : idx + 1,
    }))
    .sort((a, b) => a.order - b.order);
}

export async function fetchPublicFormOptions(
  signal?: AbortSignal,
): Promise<PublicFormOptionsResponse | null> {
  if (!PUBLIC_API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${PUBLIC_API_BASE_URL}/api/public/form-options`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Unable to load form options (${response.status}).`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error("Form options service returned an unexpected response.");
  }

  const payload = (await response.json()) as Record<string, unknown>;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("Invalid form options response format.");
  }

  return {
    updatedAt: typeof payload.updatedAt === "string" ? payload.updatedAt : undefined,
    fuelTypes: normalizeCategoryOptions(payload.fuelTypes, FALLBACK_PUBLIC_FORM_OPTIONS.fuelTypes, "fuelTypes"),
    transmissions: normalizeCategoryOptions(payload.transmissions, FALLBACK_PUBLIC_FORM_OPTIONS.transmissions, "transmissions"),
    bodyTypes: normalizeCategoryOptions(payload.bodyTypes, FALLBACK_PUBLIC_FORM_OPTIONS.bodyTypes, "bodyTypes"),
    vehicleCategories: normalizeCategoryOptions(
      payload.vehicleCategories,
      FALLBACK_PUBLIC_FORM_OPTIONS.vehicleCategories,
      "vehicleCategories",
    ),
    vehicleConditions: normalizeCategoryOptions(
      payload.vehicleConditions,
      FALLBACK_PUBLIC_FORM_OPTIONS.vehicleConditions,
      "vehicleConditions",
    ),
    financeTenures: normalizeCategoryOptions(
      payload.financeTenures,
      FALLBACK_PUBLIC_FORM_OPTIONS.financeTenures,
      "financeTenures",
    ),
    financeRates: normalizeCategoryOptions(
      payload.financeRates,
      FALLBACK_PUBLIC_FORM_OPTIONS.financeRates,
      "financeRates",
    ),
    employmentTypes: normalizeCategoryOptions(
      payload.employmentTypes,
      FALLBACK_PUBLIC_FORM_OPTIONS.employmentTypes,
      "employmentTypes",
    ),
    incomeRanges: normalizeCategoryOptions(
      payload.incomeRanges,
      FALLBACK_PUBLIC_FORM_OPTIONS.incomeRanges,
      "incomeRanges",
    ),
  };
}

export function getSubmittedOptionValue(
  category: PublicFormOptionCategory,
  option: PublicFormOption,
): string {
  if (category === "financeTenures" || category === "financeRates") {
    return String(option.value);
  }
  if (category === "vehicleConditions") {
    const canonical = String(option.value).trim().toLowerCase();
    return LEGACY_CONDITION_SUBMIT_VALUES[canonical] ?? option.label;
  }
  return option.label;
}

export function getLocalizedOptionLabel(option: PublicFormOption): string {
  return option.label;
}

export function buildSelectChoices(
  options: PublicFormOption[],
  category: PublicFormOptionCategory,
  currentValue?: string,
): SelectChoice[] {
  const choices: SelectChoice[] = options.map((opt) => ({
    value: getSubmittedOptionValue(category, opt),
    label: getLocalizedOptionLabel(opt),
    canonicalValue: String(opt.value),
  }));

  const currentTrimmed = String(currentValue ?? "").trim();
  if (currentTrimmed) {
    const matchesExisting = choices.some(
      (choice) =>
        choice.value === currentTrimmed ||
        (category === "financeRates" &&
          Number.isFinite(Number(choice.value)) &&
          Number.isFinite(Number(currentTrimmed)) &&
          Number(choice.value) === Number(currentTrimmed)),
    );
    if (!matchesExisting) {
      choices.push({
        value: currentTrimmed,
        label: `${currentTrimmed} (Unavailable)`,
        canonicalValue: currentTrimmed,
        isUnavailable: true,
      });
    }
  }

  return choices;
}

export function resolveDisplayLabelForValue(
  options: PublicFormOption[],
  category: PublicFormOptionCategory,
  rawValue: string,
): string {
  const trimmed = String(rawValue ?? "").trim();
  if (!trimmed) return "";
  const lower = trimmed.toLowerCase();

  const matched = options.find((opt) => {
    const submitted = getSubmittedOptionValue(category, opt).toLowerCase();
    return (
      submitted === lower ||
      String(opt.value).toLowerCase() === lower ||
      opt.label.toLowerCase() === lower ||
      opt.labelTa.toLowerCase() === lower
    );
  });

  return matched ? getLocalizedOptionLabel(matched) : trimmed;
}
