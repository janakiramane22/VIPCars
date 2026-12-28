import { PUBLIC_API_BASE_URL, resolvePublicAssetUrl } from "./publicVehicleApi";
import { DEFAULT_PRIMARY_PHONE, SHOWROOM_MAP_URL } from "../utils/contact";

export type PublicOperatingDay = {
  day: string;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
};

export type PublicShowroomSettings = {
  dealershipName: string;
  showroomName: string;
  businessDescription: string;
  addressLine: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
  landmark: string;
  fullAddress: string;
  primaryPhone: string;
  secondaryPhones: string[];
  whatsappNumber: string;
  googleMapsUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  logoUrl: string | null;
  operatingHours: {
    days: PublicOperatingDay[];
  };
};

export const DEFAULT_PUBLIC_SETTINGS: PublicShowroomSettings = {
  dealershipName: "VIP CARS",
  showroomName: "VIP CARS",
  businessDescription:
    "VIP CARS is a pre-owned car dealership in Gandhipuram, Coimbatore, owning and selling its own inspected vehicles—backed by verified documents and clear guidance.",
  addressLine: "468 Ponnaiyan Street, Cross Cut Road, Ram Nagar, Gandhipuram",
  city: "Coimbatore",
  state: "Tamil Nadu",
  country: "India",
  pinCode: "641009",
  landmark: "",
  fullAddress:
    "468 Ponnaiyan Street, Cross Cut Road, Ram Nagar, Gandhipuram, Coimbatore, Tamil Nadu 641009",
  primaryPhone: DEFAULT_PRIMARY_PHONE,
  secondaryPhones: [],
  whatsappNumber: DEFAULT_PRIMARY_PHONE,
  googleMapsUrl: SHOWROOM_MAP_URL,
  instagramUrl: "",
  youtubeUrl: "",
  logoUrl: null,
  operatingHours: {
    days: [
      { day: "Monday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
      { day: "Tuesday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
      { day: "Wednesday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
      { day: "Thursday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
      { day: "Friday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
      { day: "Saturday", isClosed: false, openTime: "09:30", closeTime: "19:30" },
      { day: "Sunday", isClosed: true, openTime: "", closeTime: "" },
    ],
  },
};

function mergePublicSettings(raw: Partial<PublicShowroomSettings> | null | undefined): PublicShowroomSettings {
  if (!raw || typeof raw !== "object") return DEFAULT_PUBLIC_SETTINGS;
  const days = Array.isArray(raw.operatingHours?.days) && raw.operatingHours.days.length > 0
    ? raw.operatingHours.days
    : DEFAULT_PUBLIC_SETTINGS.operatingHours.days;

  return {
    dealershipName: String(raw.dealershipName ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.dealershipName,
    showroomName: String(raw.showroomName ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.showroomName,
    businessDescription:
      String(raw.businessDescription ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.businessDescription,
    addressLine: String(raw.addressLine ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.addressLine,
    city: String(raw.city ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.city,
    state: String(raw.state ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.state,
    country: String(raw.country ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.country,
    pinCode: String(raw.pinCode ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.pinCode,
    landmark: String(raw.landmark ?? "").trim(),
    fullAddress: String(raw.fullAddress ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.fullAddress,
    primaryPhone: String(raw.primaryPhone ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.primaryPhone,
    secondaryPhones: Array.isArray(raw.secondaryPhones)
      ? raw.secondaryPhones.map((p) => String(p ?? "").trim()).filter(Boolean)
      : [],
    whatsappNumber: String(raw.whatsappNumber ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.whatsappNumber,
    googleMapsUrl: String(raw.googleMapsUrl ?? "").trim() || DEFAULT_PUBLIC_SETTINGS.googleMapsUrl,
    instagramUrl: String(raw.instagramUrl ?? "").trim(),
    youtubeUrl: String(raw.youtubeUrl ?? "").trim(),
    logoUrl: resolvePublicAssetUrl(raw.logoUrl) ?? null,
    operatingHours: { days },
  };
}

export async function fetchPublicSettings(signal?: AbortSignal): Promise<PublicShowroomSettings> {
  if (!PUBLIC_API_BASE_URL) {
    return DEFAULT_PUBLIC_SETTINGS;
  }
  const response = await fetch(`${PUBLIC_API_BASE_URL}/api/public/settings`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) {
    throw new Error(`Unable to load showroom settings (${response.status}).`);
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error("Showroom settings service returned an unexpected response.");
  }
  const payload = (await response.json()) as Partial<PublicShowroomSettings>;
  return mergePublicSettings(payload);
}
