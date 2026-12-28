export const PHONE_REGEX = /^[+\d\s()-]{10,18}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const URL_REGEX = /^https?:\/\/.+/;
export const PIN_REGEX = /^\d{6}$/;
export const VEHICLE_ID_REGEX = /^VIP-[A-Z0-9]{2,6}-[A-Z0-9]{2,5}-\d{2,}$/;

export function isValidEmail(value: unknown): boolean {
	return EMAIL_REGEX.test(String(value ?? "").trim());
}

export function isValidPhone(value: unknown): boolean {
	return PHONE_REGEX.test(String(value ?? "").trim());
}

export function isValidUrl(value: unknown): boolean {
	return URL_REGEX.test(String(value ?? "").trim());
}

export function isValidPinCode(value: unknown): boolean {
	return PIN_REGEX.test(String(value ?? "").trim());
}

export function getTodayIsoDate(): string {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}
