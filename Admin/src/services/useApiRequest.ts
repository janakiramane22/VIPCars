import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiRequestStatus } from "../types/api";
import { apiClient, isApiTransportAvailable } from "./apiClient";

export interface UseApiRequestOptions {
	enabled?: boolean;
}

export interface UseApiRequestResult<T> {
	status: ApiRequestStatus;
	data: T | null;
	error: Error | null;
	isLoading: boolean;
	isUnconfigured: boolean;
	refetch: () => Promise<T | null>;
}

/**
 * Native Fetch hook with AbortController cleanup and stale-request protection.
 * Returns status: 'unconfigured' | 'idle' | 'loading' | 'success' | 'error'.
 */
export function useApiRequest<T = unknown>(
	path: string | null | undefined,
	{ enabled = true }: UseApiRequestOptions = {},
): UseApiRequestResult<T> {
	const [state, setState] = useState<{
		status: ApiRequestStatus;
		data: T | null;
		error: Error | null;
	}>(() => ({
		status: !isApiTransportAvailable
			? "unconfigured"
			: enabled
				? "loading"
				: "idle",
		data: null,
		error: null,
	}));
	const activeControllerRef = useRef<AbortController | null>(null);
	const requestIdRef = useRef(0);

	const refetch = useCallback(async (): Promise<T | null> => {
		if (!isApiTransportAvailable || !path) {
			setState({
				status: !isApiTransportAvailable ? "unconfigured" : "idle",
				data: null,
				error: null,
			});
			return null;
		}
		if (activeControllerRef.current) {
			activeControllerRef.current.abort();
		}
		const controller = new AbortController();
		activeControllerRef.current = controller;
		const currentId = ++requestIdRef.current;
		setState((prev) => ({ ...prev, status: "loading", error: null }));

		try {
			const data = await apiClient.get<T>(path, { signal: controller.signal });
			if (currentId === requestIdRef.current) {
				setState({ status: "success", data, error: null });
			}
			return data;
		} catch (err) {
			if (err instanceof Error && err.name === "AbortError") {
				return null;
			}
			const errorObj = err instanceof Error ? err : new Error("Request failed");
			if (currentId === requestIdRef.current) {
				setState({ status: "error", data: null, error: errorObj });
			}
			return null;
		}
	}, [path]);

	useEffect(() => {
		if (!enabled || !isApiTransportAvailable || !path) return undefined;
		const controller = new AbortController();
		activeControllerRef.current = controller;
		const currentId = ++requestIdRef.current;

		apiClient
			.get<T>(path, { signal: controller.signal })
			.then((data) => {
				if (currentId === requestIdRef.current) {
					setState({ status: "success", data, error: null });
				}
			})
			.catch((err: unknown) => {
				if (err instanceof Error && err.name === "AbortError") return;
				const errorObj = err instanceof Error ? err : new Error("Request failed");
				if (currentId === requestIdRef.current) {
					setState({ status: "error", data: null, error: errorObj });
				}
			});

		return () => {
			controller.abort();
		};
	}, [enabled, path]);

	return {
		...state,
		isLoading: state.status === "loading",
		isUnconfigured: state.status === "unconfigured",
		refetch,
	};
}
