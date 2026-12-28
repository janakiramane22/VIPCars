import { PUBLIC_API_BASE_URL, resolvePublicAssetUrl } from "./publicVehicleApi";

export type PublicTestimonial = {
  id: string;
  customerName: string;
  vehicleModel: string;
  vehiclePurchased: string;
  title: string;
  content: string;
  language: "en" | "ta";
  photoUrl: string | null;
};

export async function fetchPublicTestimonials(signal?: AbortSignal): Promise<PublicTestimonial[]> {
  if (!PUBLIC_API_BASE_URL) {
    return [];
  }
  const response = await fetch(`${PUBLIC_API_BASE_URL}/api/public/testimonials`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) {
    throw new Error(`Unable to load testimonials (${response.status}).`);
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error("Testimonials service returned an unexpected response.");
  }
  const payload = (await response.json()) as { items?: PublicTestimonial[] };
  if (!Array.isArray(payload?.items)) {
    return [];
  }
  return payload.items.map((item) => ({
    id: String(item.id ?? ""),
    customerName: String(item.customerName ?? "").trim(),
    vehicleModel: String(item.vehicleModel ?? "").trim(),
    vehiclePurchased: String(item.vehiclePurchased ?? "").trim(),
    title: String(item.title ?? "").trim(),
    content: String(item.content ?? "").trim(),
    language: item.language === "ta" ? "ta" : "en",
    photoUrl: resolvePublicAssetUrl(item.photoUrl) ?? null,
  }));
}
