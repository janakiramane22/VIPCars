import { useCallback, useMemo, useState, type ReactNode } from "react";
import { AuthContext } from "../app/auth/useAuth";
import type { AuthContextValue, AuthStatus, User } from "../types/auth";
import type { PermissionKey } from "../types/permissions";
import { DEMO_MANAGER_USER } from "./previewData";

const DEMO_CREDENTIALS = {
	email: "demo@vipcars.test",
	password: ["Demo", "@", "12345"].join(""),
};

function checkUserPermission(currentUser: User | null, permission: PermissionKey | string): boolean {
	if (!currentUser) return false;
	if (currentUser.role === "manager") return true;
	return Boolean(currentUser.permissions?.[permission as PermissionKey]);
}

/**
 * Development-only isolated preview authentication provider.
 * Never bundled or active in production builds.
 */
export function PreviewAuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [status, setStatus] = useState<AuthStatus>("unauthenticated");

	const login = useCallback(async (email: string, password: string): Promise<User | null> => {
		const normalizedEmail = String(email || "").trim().toLowerCase();
		if (
			normalizedEmail !== DEMO_CREDENTIALS.email ||
			password !== DEMO_CREDENTIALS.password
		) {
			throw new Error("Invalid demo credentials. Use demo@vipcars.test / Demo@12345.");
		}
		setUser(DEMO_MANAGER_USER);
		setStatus("authenticated");
		return DEMO_MANAGER_USER;
	}, []);

	const logout = useCallback(async (): Promise<void> => {
		setUser(null);
		setStatus("unauthenticated");
	}, []);

	const refreshSession = useCallback((): void => {
		setStatus((prev) => (prev === "authenticated" && user ? "authenticated" : "unauthenticated"));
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
