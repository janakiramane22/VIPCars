import { Navigate, Outlet, useLocation } from "react-router-dom";
import { hasVerifiedSession } from "../account/accountHelpers";

/**
 * Fail-closed route guard for authenticated routes.
 *
 * Security notice: Frontend route protection is a UX boundary only and is NOT a
 * security control. Future backend APIs must independently enforce authentication
 * and authorization on every protected endpoint.
 *
 * During the frontend-only phase, no verified session exists (isAuthenticated
 * defaults to false), and query parameters, router state, localStorage, or
 * sessionStorage are never trusted as proof of authentication.
 */
export function ProtectedRoute({
  isAuthenticated = false,
  redirectTo = "/unauthorized",
  children,
}) {
  const location = useLocation();

  if (!hasVerifiedSession(isAuthenticated)) {
    return <Navigate to={redirectTo} replace state={{ from: location.pathname }} />;
  }

  return children ?? <Outlet />;
}
