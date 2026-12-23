/**
 * Pure helpers for Day 11 account summary formatting and fail-closed access checks.
 */

export function formatAccountField(value, fallback = "Not available") {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed ? trimmed : fallback;
}

export function getAccountInitials(name) {
  if (typeof name !== "string") return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Fail-closed check: returns true only when a verified boolean true is passed.
 * Frontend route checks are UX guards only; backend APIs must enforce auth independently.
 */
export function hasVerifiedSession(isAuthenticated) {
  return isAuthenticated === true;
}
