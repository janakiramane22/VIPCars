import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { AlertCircle, Clock, RefreshCw } from "lucide-react";
import { Button, StatePanel } from "../../components/ui";
import { useAuth } from "./useAuth";

export function RequireAuth({ children }: { children: ReactNode }) {
	const location = useLocation();
	const { status, user, authError, isBackendConnected, refreshSession } =
		useAuth();

	if (!isBackendConnected) {
		return (
			<StatePanel
				tone="error"
				icon={<AlertCircle size={20} />}
				title="Admin backend API is not configured"
				description="Set VITE_API_BASE_URL to connect the authentication service before accessing VIP CARS Admin."
			/>
		);
	}

	if (status === "loading") {
		return (
			<StatePanel
				icon={<Clock size={20} />}
				title="Checking session…"
				description="Verifying your VIP CARS Admin authentication status."
			/>
		);
	}

	if (status === "error") {
		return (
			<StatePanel
				tone="error"
				icon={<AlertCircle size={20} />}
				title="Unable to verify session"
				description={
					authError ||
					"Could not reach the authentication service. Please retry."
				}
				action={
					<Button
						type="button"
						variant="primary"
						leftIcon={<RefreshCw size={16} aria-hidden="true" />}
						onClick={() => refreshSession()}
					>
						Retry
					</Button>
				}
			/>
		);
	}

	if (status !== "authenticated" || !user) {
		const from = `${location.pathname}${location.search}${location.hash}`;
		return <Navigate to="/login" replace state={{ from }} />;
	}

	if (user.role !== "manager") {
		return (
			<StatePanel
				tone="error"
				icon={<AlertCircle size={20} />}
				title="Access denied"
				description="Only authorized Managers can access this panel."
			/>
		);
	}

	return <>{children}</>;
}
