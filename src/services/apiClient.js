import { getApiConfig } from "../config/apiConfig.js";
import {
  API_ERROR_CODES,
  createApiError,
  createBackendNotConnectedResult,
} from "../utils/apiErrors.js";

const ALLOWED_METHODS = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);

/**
 * Reusable API client interface for future backend integration.
 *
 * Day 12 constraint: No fetch(), XMLHttpRequest, localhost requests, or
 * simulated HTTP responses are executed. All requests return an explicit
 * BACKEND_NOT_CONNECTED result.
 */
export function request({
  method = "GET",
  path = "",
  body = null,
  headers = {},
  signal = null,
  config = getApiConfig(),
} = {}) {
  const normalizedMethod = String(method ?? "GET").trim().toUpperCase();
  const normalizedPath = typeof path === "string" ? path.trim() : "";

  if (!ALLOWED_METHODS.has(normalizedMethod) || !normalizedPath) {
    return {
      ok: false,
      data: null,
      error: createApiError(API_ERROR_CODES.INVALID_REQUEST),
      meta: {
        source: "frontend-stub",
        backendConnected: false,
        method: normalizedMethod,
        path: normalizedPath,
      },
    };
  }

  if (signal?.aborted) {
    return {
      ok: false,
      data: null,
      error: createApiError(API_ERROR_CODES.REQUEST_CANCELLED),
      meta: {
        source: "frontend-stub",
        backendConnected: false,
        method: normalizedMethod,
        path: normalizedPath,
      },
    };
  }

  void body;
  void headers;
  void config;

  const result = createBackendNotConnectedResult(`${normalizedMethod} ${normalizedPath}`);
  return {
    ...result,
    meta: {
      ...result.meta,
      method: normalizedMethod,
      path: normalizedPath,
    },
  };
}

export const apiClient = {
  request,
  get: (path, options = {}) => request({ ...options, method: "GET", path }),
  post: (path, body, options = {}) => request({ ...options, method: "POST", path, body }),
  put: (path, body, options = {}) => request({ ...options, method: "PUT", path, body }),
  patch: (path, body, options = {}) => request({ ...options, method: "PATCH", path, body }),
  delete: (path, options = {}) => request({ ...options, method: "DELETE", path }),
};
