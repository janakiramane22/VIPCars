const rawBaseUrl = import.meta.env?.VITE_API_BASE_URL;

export const API_BASE_URL = rawBaseUrl ? rawBaseUrl.replace(/\/+$/, "") : "";
export const isBackendConfigured = Boolean(API_BASE_URL);
export const isApiTransportAvailable =
	isBackendConfigured ||
	(import.meta.env.DEV && !import.meta.env.PROD && !API_BASE_URL);

export class ApiError extends Error {
	status: number;
	code?: string;

	constructor(message: string, status: number, code?: string) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.code = code;
	}
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
	body?: unknown;
}

export interface ApiClientConfig {
	baseUrl?: string;
	fetchImpl?: typeof globalThis.fetch;
}

export interface ApiClient {
	request: <T = unknown>(path: string, options?: ApiRequestOptions) => Promise<T>;
	get: <T = unknown>(path: string, options?: ApiRequestOptions) => Promise<T>;
	post: <T = unknown>(path: string, body?: unknown, options?: ApiRequestOptions) => Promise<T>;
	patch: <T = unknown>(path: string, body?: unknown, options?: ApiRequestOptions) => Promise<T>;
	put: <T = unknown>(path: string, body?: unknown, options?: ApiRequestOptions) => Promise<T>;
	delete: <T = unknown>(path: string, options?: ApiRequestOptions) => Promise<T>;
}

export function createApiClient({
	baseUrl = API_BASE_URL,
	fetchImpl = globalThis.fetch,
}: ApiClientConfig = {}): ApiClient {
	const normalizedBase = baseUrl ? baseUrl.replace(/\/+$/, "") : "";
	const configured = Boolean(normalizedBase);

	async function request<T = unknown>(
		path: string,
		options: ApiRequestOptions = {},
	): Promise<T> {
		if (!configured) {
			if (import.meta.env.DEV && !import.meta.env.PROD) {
				const { handlePreviewApiRequest } = await import(
					"../preview/previewApiAdapter"
				);
				return handlePreviewApiRequest(path, options) as Promise<T>;
			}
			throw new ApiError(
				"Backend API URL is not configured. Set VITE_API_BASE_URL to connect.",
				503,
				"BACKEND_UNCONFIGURED",
			);
		}

		const { body, headers, signal, ...rest } = options;
		const isFormData =
			typeof FormData !== "undefined" && body instanceof FormData;

		const requestHeaders: HeadersInit = isFormData
			? { ...(headers as Record<string, string>) }
			: { "Content-Type": "application/json", ...(headers as Record<string, string>) };

		let response: Response;
		try {
			response = await fetchImpl(`${normalizedBase}${path}`, {
				...rest,
				signal,
				credentials: "include",
				headers: requestHeaders,
				body:
					body === undefined
						? undefined
						: isFormData
							? (body as FormData)
							: JSON.stringify(body),
			});
		} catch (err) {
			if (err instanceof Error && err.name === "AbortError") {
				throw err;
			}
			throw new ApiError(
				"Unable to reach the backend server. Check your network connection.",
				0,
				"NETWORK_ERROR",
			);
		}

		if (!response.ok) {
			let message = `Request failed with status ${response.status}`;
			let code: string | undefined;
			try {
				const payload = (await response.json()) as {
					message?: string;
					code?: string;
				};
				if (payload?.message) message = payload.message;
				if (payload?.code) code = payload.code;
			} catch {
				// Non-JSON error body; keep status-based message without leaking details
			}
			throw new ApiError(message, response.status, code);
		}

		if (response.status === 204 || response.status === 205) {
			return undefined as T;
		}

		const text = await response.text();
		if (!text) {
			return undefined as T;
		}
		return JSON.parse(text) as T;
	}

	return {
		request,
		get: <T = unknown>(path: string, options?: ApiRequestOptions) =>
			request<T>(path, { ...options, method: "GET" }),
		post: <T = unknown>(path: string, body?: unknown, options?: ApiRequestOptions) =>
			request<T>(path, { ...options, method: "POST", body }),
		patch: <T = unknown>(path: string, body?: unknown, options?: ApiRequestOptions) =>
			request<T>(path, { ...options, method: "PATCH", body }),
		put: <T = unknown>(path: string, body?: unknown, options?: ApiRequestOptions) =>
			request<T>(path, { ...options, method: "PUT", body }),
		delete: <T = unknown>(path: string, options?: ApiRequestOptions) =>
			request<T>(path, { ...options, method: "DELETE" }),
	};
}

export const apiClient = createApiClient();
export const apiRequest = apiClient.request;
