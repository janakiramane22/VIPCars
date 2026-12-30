/**
 * Validates a 10-digit Indian mobile number (optionally prefixed with 0 or +91).
 */
export function isIndianMobile(raw: string): boolean {
	let digits = raw.replace(/\D/g, "");
	if (digits.length === 12 && digits.startsWith("91")) {
		digits = digits.slice(2);
	}
	if (digits.length === 11 && digits.startsWith("0")) {
		digits = digits.slice(1);
	}
	return /^[6-9]\d{9}$/.test(digits);
}
