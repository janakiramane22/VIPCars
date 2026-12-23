import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../components/auth/ProtectedRoute";
import { RootLayout } from "../components/layout/RootLayout";
import { AccountPage } from "../pages/AccountPage";
import { AdminLoginPage } from "../pages/AdminLoginPage";
import { AllCarsPage } from "../pages/AllCarsPage";
import { CarDetailsPage } from "../pages/CarDetailsPage";
import { FinancePage } from "../pages/FinancePage";
import { HomePage } from "../pages/HomePage";
import { SellCarPage } from "../pages/SellCarPage";
import { SignupPage } from "../pages/SignupPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage";
import { UnauthorizedPage } from "../pages/UnauthorizedPage";


export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="cars" element={<AllCarsPage />} />
        <Route path="cars/:id" element={<CarDetailsPage />} />
        <Route path="sell" element={<SellCarPage />} />
        <Route path="finance" element={<FinancePage />} />
        <Route path="admin" element={<AdminLoginPage />} />
        <Route 
          path="account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          } />
        <Route path="admin/signup" element={<SignupPage />} />
        <Route path="admin/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="unauthorized" element={<UnauthorizedPage />} />
        {/* <Route path="/cars/:id" element={<CarDetailsPage />} />       */}
      </Route>
    </Routes>
  );
}
