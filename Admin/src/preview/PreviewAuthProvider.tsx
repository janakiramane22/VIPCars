import { useCallback, useMemo, useState, type ReactNode } from "react";
import { AuthContext } from "../app/auth/useAuth";
import type { AuthContextValue, AuthStatus, User } from "../types/auth";
import type { PermissionKey } from "../types/permissions";
import { DEMO_MANAGER_USER } from "./previewData";

const MANAGER_PREVIEW_CREDENTIALS = {
	email: "demo@vipcars.test",
	password: ["Demo", "@", "12345"].join(""),
};

function checkUserPermission(
	currentUser: User | null,
	permission: PermissionKey | string,
): boolean {
	if (!currentUser || currentUser.role !== "manager") return false;
	return currentUser.permissions?.[permission as PermissionKey] ?? true;
}

/**
 * Development-only isolated preview authentication provider.
 * Never bundled or active in production builds.
 */
export function PreviewAuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [status, setStatus] = useState<AuthStatus>("unauthenticated");

	const login = useCallback(
		async (email: string, password: string): Promise<User | null> => {
			const normalizedEmail = String(email || "").trim().toLowerCase();
			if (
				normalizedEmail === MANAGER_PREVIEW_CREDENTIALS.email &&
				password === MANAGER_PREVIEW_CREDENTIALS.password
			) {
				setUser(DEMO_MANAGER_USER);
				setStatus("authenticated");
				return DEMO_MANAGER_USER;
			}
			throw new Error(
				"Invalid demo credentials. Use demo@vipcars.test / Demo@12345.",
			);
		},
		[],
	);

	const logout = useCallback(async (): Promise<void> => {
		setUser(null);
		setStatus("unauthenticated");
	}, []);

	const refreshSession = useCallback((): void => {
		setStatus((prev) =>
			prev === "authenticated" && user ? "authenticated" : "unauthenticated",
		);
	}, [user]);

	const value = useMemo<AuthContextValue>(
		() => ({
			status,
			user,
			authError: null,
			isBackendConnected: true,
			isPreviewMode: true,
			hasPermission: (permission) => checkUserPermission(user, permission),
			login,
			logout,
			refreshSession,
		}),
		[status, user, login, logout, refreshSession],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default PreviewAuthProvider;
