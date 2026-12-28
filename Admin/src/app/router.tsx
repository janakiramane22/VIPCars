import { createBrowserRouter, Navigate, useParams } from "react-router";
import { ModulePlaceholder } from "../components/ModulePlaceholder";
import { BuyRequestDetailPage } from "../features/buy-requests/BuyRequestDetailPage";
import { BuyRequestsPage } from "../features/buy-requests/BuyRequestsPage";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { FinanceEnquiriesPage } from "../features/finance-enquiries/FinanceEnquiriesPage";
import { FinanceEnquiryDetailPage } from "../features/finance-enquiries/FinanceEnquiryDetailPage";
import { CustomerDetailPage } from "../features/customers/CustomerDetailPage";
import { CustomersPage } from "../features/customers/CustomersPage";
import { SellExchangeDetailPage } from "../features/sell-exchange/SellExchangeDetailPage";
import { SellExchangePage } from "../features/sell-exchange/SellExchangePage";
import { SettingsPage } from "../features/settings/SettingsPage";
import { AddTestimonialPage } from "../features/testimonials/AddTestimonialPage";
import { EditTestimonialPage } from "../features/testimonials/EditTestimonialPage";
import { TestimonialDetailPage } from "../features/testimonials/TestimonialDetailPage";
import { TestimonialsPage } from "../features/testimonials/TestimonialsPage";
import { AddVehiclePage } from "../features/vehicles/AddVehiclePage";
import { EditVehiclePage } from "../features/vehicles/EditVehiclePage";
import { VehicleDetailPage } from "../features/vehicles/VehicleDetailPage";
import { VehicleInventoryPage } from "../features/vehicles/VehicleInventoryPage";
import { LoginPage } from "./auth/LoginPage";
import { RequireAuth } from "./auth/RequireAuth";
import { AdminLayout } from "./layouts/AdminLayout";
import { AuthLayout } from "./layouts/AuthLayout";

function LegacySellExchangeDetailRedirect() {
	const { id } = useParams<{ id: string }>();
	return (
		<Navigate
			to={id ? `/sell-requests/${encodeURIComponent(id)}` : "/sell-requests"}
			replace
		/>
	);
}

export const router = createBrowserRouter([
	{
		path: "/login",
		element: <AuthLayout />,
		children: [
			{
				index: true,
				element: <LoginPage />,
			},
		],
	},
	{
		path: "/",
		element: (
			<RequireAuth>
				<AdminLayout />
			</RequireAuth>
		),
		children: [
			{
				index: true,
				element: <DashboardPage />,
			},
			{
				path: "vehicles",
				element: <VehicleInventoryPage />,
			},
			{
				path: "vehicles/new",
				element: <AddVehiclePage />,
			},
			{
				path: "vehicles/:id",
				element: <VehicleDetailPage />,
			},
			{
				path: "vehicles/:id/edit",
				element: <EditVehiclePage />,
			},
			{
				path: "buy-requests",
				element: <BuyRequestsPage />,
			},
			{
				path: "buy-requests/:id",
				element: <BuyRequestDetailPage />,
			},
			{
				path: "finance-enquiries",
				element: <FinanceEnquiriesPage />,
			},
			{
				path: "finance-enquiries/:id",
				element: <FinanceEnquiryDetailPage />,
			},
			{
				path: "customers",
				element: <CustomersPage />,
			},
			{
				path: "customers/:customerId",
				element: <CustomerDetailPage />,
			},
			{
				path: "sell-requests",
				element: <SellExchangePage />,
			},
			{
				path: "sell-requests/:id",
				element: <SellExchangeDetailPage />,
			},
			{
				path: "sell-exchange",
				element: <Navigate to="/sell-requests" replace />,
			},
			{
				path: "sell-exchange/:id",
				element: <LegacySellExchangeDetailRedirect />,
			},
			{
				path: "testimonials",
				element: <TestimonialsPage />,
			},
			{
				path: "testimonials/new",
				element: <AddTestimonialPage />,
			},
			{
				path: "testimonials/:id",
				element: <TestimonialDetailPage />,
			},
			{
				path: "testimonials/:id/edit",
				element: <EditTestimonialPage />,
			},
			{
				path: "settings",
				element: <SettingsPage />,
			},
			{
				path: "*",
				element: (
					<ModulePlaceholder
						title="Page Not Found"
						description="The requested admin route does not exist."
						routePath="*"
					/>
				),
			},
		],
	},
]);
