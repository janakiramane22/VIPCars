const rawBaseUrl = import.meta.env?.VITE_API_BASE_URL;
const normalizedBaseUrl = rawBaseUrl ? String(rawBaseUrl).trim().replace(/\/+$/, "") : "";

export const isLocalPreviewMode = Boolean(
	import.meta.env?.DEV && !import.meta.env?.PROD && !normalizedBaseUrl,
);
