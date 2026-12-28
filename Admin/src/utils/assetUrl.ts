import { API_BASE_URL } from "../services/apiClient";

/**
 * Resolves a backend asset URL (relative `/uploads/...` or legacy `http://.../uploads/...`)
 * against `API_BASE_URL`, upgrading same-host `http://` to `https://` when Admin uses HTTPS.
 */
export function resolveAdminAssetUrl(rawUrl: string | null | undefined): string {
	const value = String(rawUrl ?? "").trim();
	if (!value) return value;

	if (value.startsWith("/uploads/") || value.startsWith("/sell-requests/")) {
		return API_BASE_URL ? `${API_BASE_URL}${value}` : value;
	}

	if (API_BASE_URL.startsWith("https://") && value.startsWith("http://")) {
		try {
			const baseParsed = new URL(API_BASE_URL);
			const assetParsed = new URL(value);
			if (
				assetParsed.hostname === baseParsed.hostname &&
				assetParsed.pathname.startsWith("/uploads/")
			) {
				return `${API_BASE_URL}${assetParsed.pathname}`;
			}
		} catch {
			// Ignore malformed URLs
		}
	}

	return value;
}
