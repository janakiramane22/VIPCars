export const CALL_BUTTON_LABEL = "Call";

export const DEFAULT_PRIMARY_PHONE = "91506 14445";

export const SHOWROOM_MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=468+Ponnaiyan+Street+Cross+Cut+Road+Ram+Nagar+Gandhipuram+Coimbatore+Tamil+Nadu+641009";

function normalizeIndianDigits(raw: string): string {
  let digits = String(raw ?? "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits || "9150614445";
}

export function telHref(phone: string = DEFAULT_PRIMARY_PHONE): string {
  return `tel:+91${normalizeIndianDigits(phone)}`;
}

export function whatsappLink(message: string, phone: string = DEFAULT_PRIMARY_PHONE) {
  const base = `https://wa.me/91${normalizeIndianDigits(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function isIndianMobile(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits);
}
