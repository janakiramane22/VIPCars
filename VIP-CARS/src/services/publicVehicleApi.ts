import type { AvailabilityStatus, CarListing, CarPhoto, FuelType, TransmissionType } from "../data/cars";

export type PublicApiVehicleImage = {
  id?: string;
  name?: string;
  url: string;
};

export type PublicApiVehicle = {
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
  availability?: string;
  images?: PublicApiVehicleImage[];
  description?: string;
  isMechanicVerified?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

export const PUBLIC_API_BASE_URL = String(
  import.meta.env.VITE_PUBLIC_API_BASE_URL ?? "",
)
  .trim()
  .replace(/\/+$/, "");

export const isPublicApiConfigured = Boolean(PUBLIC_API_BASE_URL);

export function resolvePublicAssetUrl(rawUrl?: string | null): string | undefined {
  const value = String(rawUrl ?? "").trim();
  if (!value) return undefined;

  if (value.startsWith("/uploads/")) {
    return PUBLIC_API_BASE_URL ? `${PUBLIC_API_BASE_URL}${value}` : value;
  }

  if (PUBLIC_API_BASE_URL.startsWith("https://") && value.startsWith("http://")) {
    try {
      const baseParsed = new URL(PUBLIC_API_BASE_URL);
      const assetParsed = new URL(value);
      if (
        assetParsed.hostname === baseParsed.hostname &&
        assetParsed.pathname.startsWith("/uploads/")
      ) {
        return `${PUBLIC_API_BASE_URL}${assetParsed.pathname}`;
      }
    } catch {
      // Ignore malformed URLs
    }
  }

  return value;
}

function normalizeFuelType(raw?: string): FuelType {
  const trimmed = String(raw ?? "").trim();
  const lower = trimmed.toLowerCase();
  if (!trimmed) return "Petrol";
  if (lower === "petrol") return "Petrol";
  if (lower === "diesel") return "Diesel";
  if (lower === "hybrid") return "Hybrid";
  return trimmed;
}

function normalizeTransmission(raw?: string): TransmissionType {
  const trimmed = String(raw ?? "").trim();
  const lower = trimmed.toLowerCase();
  if (!trimmed) return "Manual";
  if (lower === "automatic") return "Automatic";
  if (lower === "manual") return "Manual";
  return trimmed;
}

function normalizeAvailability(raw?: string): AvailabilityStatus {
  if (raw === "Reserved") return "Reserved";
  if (raw === "Sold") return "Sold";
  return "Available";
}

function formatOwnership(ownersCount?: number | null): string {
  const count = Number(ownersCount);
  if (!Number.isFinite(count) || count <= 1) return "1st Owner (Verified)";
  if (count === 2) return "2nd Owner";
  if (count === 3) return "3rd Owner";
  return `${count}th Owner`;
}

function formatPriceDisplay(sellingPriceInr: number): { priceLakhs: number; priceDisplay: string } {
  const price = Number(sellingPriceInr);
  if (!Number.isFinite(price) || price <= 0) {
    return { priceLakhs: 0, priceDisplay: "Price on request" };
  }
  const lakhs = Math.round((price / 100000) * 100) / 100;
  return {
    priceLakhs: lakhs,
    priceDisplay: `₹${lakhs.toFixed(2)} lakh`,
  };
}

export function adaptPublicVehicleToCarListing(raw: PublicApiVehicle): CarListing {
  const id = raw.vehicleId || raw.id;
  const { priceLakhs, priceDisplay } = formatPriceDisplay(raw.sellingPriceInr);
  const images = Array.isArray(raw.images)
    ? raw.images
        .map((img) => ({
          ...img,
          url: resolvePublicAssetUrl(img?.url) ?? "",
        }))
        .filter((img) => Boolean(img.url))
    : [];
  const gallery: CarPhoto[] = images.map((img, idx) => ({
    id: img.id || `${id}-img-${idx}`,
    src: img.url,
    label: idx === 0 ? "Primary Photo" : `Photo ${idx + 1}`,
    viewType: "Front",
    alt: `${raw.make} ${raw.model}${img.name ? ` — ${img.name}` : ""}`,
  }));

  const description = String(raw.description ?? "").trim();

  return {
    id,
    brand: String(raw.make ?? "").trim(),
    model: String(raw.model ?? "").trim(),
    variant: String(raw.variant ?? "").trim(),
    year: Number(raw.manufacturingYear) || new Date().getFullYear(),
    km: Number(raw.kilometresDriven) || 0,
    fuel: normalizeFuelType(raw.fuelType),
    transmission: normalizeTransmission(raw.transmission),
    status: normalizeAvailability(raw.availability),
    priceLakhs,
    priceDisplay,
    ownership: formatOwnership(raw.ownersCount),
    bodyType: String(raw.bodyType ?? "").trim() || "Pre-Owned Vehicle",
    color: String(raw.colour ?? "").trim() || "—",
    engine: `${normalizeFuelType(raw.fuelType)} · ${normalizeTransmission(raw.transmission)}`,
    rto: String(raw.registrationLocation ?? "").trim() || "Coimbatore",
    insurance: "Verified at Showroom",
    location: "Gandhipuram, Coimbatore",
    addedAt: raw.createdAt ? String(raw.createdAt).slice(0, 10) : new Date().toISOString().slice(0, 10),
    image: images[0]?.url,
    gallery: gallery.length > 0 ? gallery : undefined,
    documentsVerified: ["Registration Certificate (RC)", "Ownership & Insurance Records"],
    inspectionSummary: description
      ? [description]
      : ["Available for in-person inspection at our Gandhipuram showroom."],
    historyStatus: "Available",
    historyNotes:
      description ||
      "RC, insurance and available service records verified for review at our Gandhipuram showroom.",
    isMechanicVerified: raw.isMechanicVerified === true,
  };
}

const PUBLIC_API_TIMEOUT_MS = 15000;

export async function fetchPublicVehicles(signal?: AbortSignal): Promise<CarListing[]> {
  if (!PUBLIC_API_BASE_URL) {
    throw new Error("Public vehicle API base URL is not configured.");
  }
  const timeoutController = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, PUBLIC_API_TIMEOUT_MS);
  const onParentAbort = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", onParentAbort, { once: true });
  }
  try {
    const response = await fetch(`${PUBLIC_API_BASE_URL}/api/public/vehicles`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: timeoutController.signal,
    });
    if (!response.ok) {
      throw new Error(`Unable to load vehicles (${response.status}).`);
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      throw new Error("Vehicle inventory service returned an unexpected response.");
    }
    const payload = (await response.json()) as { items?: unknown };
    if (!Array.isArray(payload?.items)) {
      throw new Error("Invalid vehicle inventory response format.");
    }
    const validItems = payload.items.filter(
      (item): item is PublicApiVehicle =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as PublicApiVehicle).id === "string" &&
        typeof (item as PublicApiVehicle).make === "string" &&
        typeof (item as PublicApiVehicle).model === "string",
    );
    if (validItems.length !== payload.items.length) {
      throw new Error("Invalid vehicle record in inventory response.");
    }
    return validItems.map(adaptPublicVehicleToCarListing);
  } catch (err) {
    if (timedOut) {
      throw new Error("Vehicle inventory request timed out. Please try again.", { cause: err });
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onParentAbort);
  }
}

export async function fetchPublicVehicleById(
  vehicleId: string,
  signal?: AbortSignal,
): Promise<CarListing> {
  if (!PUBLIC_API_BASE_URL) {
    throw new Error("Public vehicle API base URL is not configured.");
  }
  const response = await fetch(
    `${PUBLIC_API_BASE_URL}/api/public/vehicles/${encodeURIComponent(vehicleId)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    },
  );
  if (!response.ok) {
    throw new Error(
      response.status === 404
        ? "Vehicle not found."
        : `Unable to load vehicle (${response.status}).`,
    );
  }
  const payload = (await response.json()) as PublicApiVehicle;
  return adaptPublicVehicleToCarListing(payload);
}

export type PublicVehicleFilterOption = {
  id: string;
  value?: string;
  label: string;
  labelTa?: string;
  min?: number | null;
  max?: number | null;
  enabled?: boolean;
  order?: number;
};

export type PublicVehicleFilterCategorySetting = {
  key: string;
  enabled: boolean;
  order: number;
};

export type PublicVehicleFilterConfig = {
  categorySettings?: PublicVehicleFilterCategorySetting[];
  categories: {
    brand: PublicVehicleFilterOption[];
    price: PublicVehicleFilterOption[];
    year: PublicVehicleFilterOption[];
    fuel: PublicVehicleFilterOption[];
    transmission: PublicVehicleFilterOption[];
    km: PublicVehicleFilterOption[];
  };
  updatedAt?: string;
};

export async function fetchPublicVehicleFilters(
  signal?: AbortSignal,
): Promise<PublicVehicleFilterConfig | null> {
  if (!PUBLIC_API_BASE_URL) {
    return null;
  }
  try {
    const response = await fetch(`${PUBLIC_API_BASE_URL}/api/public/vehicle-filters`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });
    if (!response.ok) return null;
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return null;
    const payload = (await response.json()) as PublicVehicleFilterConfig;
    if (!payload?.categories) return null;
    return payload;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") throw err;
    return null;
  }
}
