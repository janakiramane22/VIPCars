import { apiClient } from "./apiClient.js";

/**
 * Frontend authentication service stub for future backend integration.
 *
 * Day 12 constraints:
 * - No real authentication, fake accounts, or hardcoded admin credentials.
 * - No generated tokens, password persistence, or simulated login/logout/reset.
 * - Always returns BACKEND_NOT_CONNECTED / unauthenticated state.
 */

export function login({ identifier = "", password = "", signal = null } = {}) {
  void identifier;
  void password;
  return apiClient.post("/api/auth/login", null, { signal });
}

export function register({ name = "", mobile = "", email = "", password = "", signal = null } = {}) {
  void name;
  void mobile;
  void email;
  void password;
  return apiClient.post("/api/auth/register", null, { signal });
}

export function forgotPassword({ identifier = "", signal = null } = {}) {
  void identifier;
  return apiClient.post("/api/auth/forgot-password", null, { signal });
}

export function logout({ signal = null } = {}) {
  return apiClient.post("/api/auth/logout", null, { signal });
}

export function getCurrentAccount({ signal = null } = {}) {
  const result = apiClient.get("/api/auth/me", { signal });
  return {
    ...result,
    account: null,
    isAuthenticated: false,
  };
}
