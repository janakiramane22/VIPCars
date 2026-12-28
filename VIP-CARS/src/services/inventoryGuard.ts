export const INVENTORY_UNAVAILABLE_MESSAGE =
  "Vehicle inventory service is currently unavailable. Please contact our showroom or try again later.";

export type DevFallbackGuardInput = {
  isDev: boolean;
  isProd: boolean;
  isApiConfigured: boolean;
  enableDevFallback?: string;
};

export function shouldUseDevFallback({
  isDev,
  isProd,
  isApiConfigured,
  enableDevFallback,
}: DevFallbackGuardInput): boolean {
  if (isProd || !isDev) return false;
  if (isApiConfigured) return false;
  return String(enableDevFallback ?? "").trim().toLowerCase() !== "false";
}
