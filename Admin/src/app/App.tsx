import { lazy, Suspense } from "react";
import { RouterProvider } from "react-router";
import { isBackendConfigured } from "../services/apiClient";
import { AuthProvider } from "./auth/AuthContext";
import { router } from "./router";

const PreviewAuthProvider =
	import.meta.env.DEV && !import.meta.env.PROD && !isBackendConfigured
		? lazy(() => import("../preview/PreviewAuthProvider"))
		: null;

export function App() {
	if (PreviewAuthProvider) {
		return (
			<Suspense fallback={null}>
				<PreviewAuthProvider>
					<RouterProvider router={router} />
				</PreviewAuthProvider>
			</Suspense>
		);
	}

	return (
		<AuthProvider>
			<RouterProvider router={router} />
		</AuthProvider>
	);
}
