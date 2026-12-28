import type { PermissionKey, UserPermissions } from "./permissions";

export type UserRole = "manager" | "staff";

export interface User {
	id: string;
	name: string;
	email: string;
	role: UserRole;
	isActive?: boolean;
	permissions?: UserPermissions;
}

export type AuthStatus =
	| "unconfigured"
	| "loading"
	| "authenticated"
	| "unauthenticated"
	| "error";

export interface LoginRequest {
	email: string;
	password: string;
}

export interface LoginResponse {
	user?: User | null;
}

export interface AuthContextValue {
	status: AuthStatus;
	user: User | null;
	authError: string | null;
	isBackendConnected: boolean;
	isPreviewMode?: boolean;
	hasPermission: (permission: PermissionKey | string) => boolean;
	login: (email: string, password: string) => Promise<User | null>;
	logout: () => Promise<void>;
	refreshSession: () => void;
}
