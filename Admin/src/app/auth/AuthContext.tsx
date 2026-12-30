import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { ApiError, apiClient, isBackendConfigured } from "../../services/apiClient";
import type {
	AuthContextValue,
	AuthStatus,
	LoginResponse,
	User,
} from "../../types/auth";
import type { PermissionKey } from "../../types/permissions";
import { AuthContext } from "./useAuth";

function checkUserPermission(
	currentUser: User | null,
	permission: PermissionKey | string,
): boolean {
	if (!currentUser) return false;
	if (currentUser.role === "manager") return true;
	return currentUser.permissions?.[permission as PermissionKey] === true;
}

/**
 * In-memory session boundary. Hydrates session state from GET /auth/me
 * when VITE_API_BASE_URL is configured. Never stores credentials in Web Storage.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [status, setStatus] = useState<AuthStatus>(() =>
		isBackendConfigured ? "loading" : "unconfigured",
	);
	const [authError, setAuthError] = useState<string | null>(null);
	const [refreshTick, setRefreshTick] = useState(0);
	const requestSeqRef = useRef(0);
	const abortControllerRef = useRef<AbortController | null>(null);

	const refreshSession = useCallback((): void => {
		if (!isBackendConfigured) {
			setUser(null);
			setStatus("unconfigured");
			setAuthError(null);
			return;
		}
		setStatus("loading");
		setAuthError(null);
		setRefreshTick((t) => t + 1);
	}, []);

	useEffect(() => {
		if (!isBackendConfigured) return undefined;
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
		}
		const controller = new AbortController();
		abortControllerRef.current = controller;
		const seq = ++requestSeqRef.current;

		apiClient
			.get<LoginResponse>("/auth/me", { signal: controller.signal })
			.then(async (data) => {
				if (seq !== requestSeqRef.current) return;
				const nextUser = data?.user ?? null;
				if (nextUser && nextUser.role !== "manager") {
					try {
						await apiClient.post("/auth/logout");
					} catch {
						// Ignore logout cleanup failure on unauthorized role
					}
					if (seq === requestSeqRef.current) {
						setUser(null);
						setStatus("unauthenticated");
						setAuthError("Only authorized Managers can access this panel.");
					}
					return;
				}
				if (nextUser) {
					setUser(nextUser);
					setStatus("authenticated");
				} else {
					setUser(null);
					setStatus("unauthenticated");
				}
				setAuthError(null);
			})
			.catch((err: unknown) => {
				if (
					(err instanceof Error && err.name === "AbortError") ||
					seq !== requestSeqRef.current
				) {
					return;
				}
				setUser(null);
				if (err instanceof ApiError && err.status === 401) {
					setStatus("unauthenticated");
					setAuthError(null);
				} else {
					setStatus("error");
					setAuthError(
						err instanceof Error
							? err.message
							: "Unable to verify your session. Please try again.",
					);
				}
			});

		return () => {
			controller.abort();
		};
	}, [refreshTick]);

	const login = useCallback(
		async (email: string, password: string): Promise<User | null> => {
			if (abortControllerRef.current) {
				abortControllerRef.current.abort();
			}
			const seq = ++requestSeqRef.current;
			const data = await apiClient.post<LoginResponse>("/auth/login", {
				email,
				password,
			});
			const nextUser = data?.user ?? null;
			if (nextUser && nextUser.role !== "manager") {
				try {
					await apiClient.post("/auth/logout");
				} catch {
					// Ignore logout cleanup failure on unauthorized role
				}
				if (seq === requestSeqRef.current) {
					setUser(null);
					setStatus("unauthenticated");
					setAuthError(null);
				}
				throw new Error("Only authorized Managers can access this panel.");
			}
			if (seq === requestSeqRef.current) {
				setUser(nextUser);
				setStatus(nextUser ? "authenticated" : "unauthenticated");
				setAuthError(null);
			}
			return nextUser;
		},
		[],
	);

	const logout = useCallback(async (): Promise<void> => {
		if (abortControllerRef.current) {
			abortControllerRef.current.abort();
		}
		const seq = ++requestSeqRef.current;
		await apiClient.post("/auth/logout");
		if (seq === requestSeqRef.current) {
			setUser(null);
			setStatus(isBackendConfigured ? "unauthenticated" : "unconfigured");
			setAuthError(null);
		}
	}, []);

	const value = useMemo<AuthContextValue>(
		() => ({
			status,
			user,
			authError,
			isBackendConnected: isBackendConfigured,
			hasPermission: (permission) => checkUserPermission(user, permission),
			login,
			logout,
			refreshSession,
		}),
		[status, user, authError, login, logout, refreshSession],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
