/**
 * Centralized frontend API and data-source configuration.
 *
 * Security note: All VITE_* environment variables are embedded into the
 * client-side bundle and exposed to the browser. Never place API keys,
 * database URLs, passwords, or authentication secrets in VITE_* variables.
 */

const SUPPORTED_DATA_SOURCES = new Set(["static"]);

export function normalizeApiBaseUrl(rawUrl) {
  if (typeof rawUrl !== "string") return "";
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  return trimmed.replace(/\/+$/, "");
}

export function resolveDataSource(rawSource) {
  if (typeof rawSource !== "string") return "static";
  const normalized = rawSource.trim().toLowerCase();
  return SUPPORTED_DATA_SOURCES.has(normalized) ? normalized : "static";
}

export function getApiConfig(env = import.meta.env) {
  const apiBaseUrl = normalizeApiBaseUrl(env?.VITE_API_BASE_URL ?? "");
  const dataSource = resolveDataSource(env?.VITE_DATA_SOURCE ?? "static");

  return {
    appName: String(env?.VITE_APP_NAME ?? "VIP CARS").trim() || "VIP CARS",
    appEnv: String(env?.VITE_APP_ENV ?? "development").trim() || "development",
    apiBaseUrl,
    dataSource,
    // Day 12 frontend-only guard: env configuration alone never enables unimplemented network transport.
    isApiTransportEnabled: false,
  };
}
