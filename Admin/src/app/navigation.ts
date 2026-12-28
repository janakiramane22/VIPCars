import type { LucideIcon } from "lucide-react";
import {
	CarFront,
	Landmark,
	LayoutDashboard,
	MessageSquareQuote,
	PlusCircle,
	RefreshCw,
	Settings,
	ShoppingBag,
	Users,
} from "lucide-react";
import type { PermissionKey } from "../types/permissions";

export interface AdminNavItem {
	label: string;
	to: string;
	icon: LucideIcon;
	end?: boolean;
	permission?: PermissionKey;
	managerOnly?: boolean;
}

export interface AdminNavGroup {
	groupLabel: string;
	items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
	{
		groupLabel: "Inventory",
		items: [
			{
				label: "Dashboard",
				to: "/",
				icon: LayoutDashboard,
				end: true,
				permission: "dashboard.view",
			},
			{
				label: "Vehicle Inventory",
				to: "/vehicles",
				icon: CarFront,
				end: true,
				permission: "vehicles.read",
			},
			{
				label: "Add Vehicle",
				to: "/vehicles/new",
				icon: PlusCircle,
				permission: "vehicles.create",
			},
		],
	},
	{
		groupLabel: "Customer Requests",
		items: [
			{
				label: "Buy Requests",
				to: "/buy-requests",
				icon: ShoppingBag,
				permission: "buyRequests.view",
			},
			{
				label: "Finance Enquiries",
				to: "/finance-enquiries",
				icon: Landmark,
				permission: "enquiries.view",
			},
			{
				label: "Sell Requests",
				to: "/sell-requests",
				icon: RefreshCw,
				permission: "exchange.view",
			},
			{
				label: "Testimonials",
				to: "/testimonials",
				icon: MessageSquareQuote,
				permission: "testimonials.view",
			},
			{
				label: "Customer History",
				to: "/customers",
				icon: Users,
				permission: "customers.view",
			},
		],
	},
	{
		groupLabel: "Administration",
		items: [
			{
				label: "Settings",
				to: "/settings",
				icon: Settings,
				permission: "settings.view",
			},
		],
	},
];
