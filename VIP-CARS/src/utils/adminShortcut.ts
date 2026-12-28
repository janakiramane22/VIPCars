export function normalizeAdminLoginUrl(rawUrl?: string): string | null {
  const trimmed = String(rawUrl ?? "").trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.pathname === "/" || parsed.pathname === "") {
      parsed.pathname = "/login";
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function resolveAdminShortcutUrl(
  rawUrl = import.meta.env.VITE_ADMIN_APP_URL,
  showFlag = import.meta.env.VITE_SHOW_ADMIN_SHORTCUT,
): string | null {
  const configured = normalizeAdminLoginUrl(rawUrl);
  const flag = String(showFlag ?? "").trim().toLowerCase();

  if (import.meta.env.DEV && !import.meta.env.PROD) {
    if (flag === "false") return null;
    return configured ?? "http://localhost:5173/login";
  }

  if (flag === "true" && configured) {
    return configured;
  }
  return null;
}
