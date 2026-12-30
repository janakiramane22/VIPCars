export type PermissionKey =
	| "dashboard.view"
	| "vehicles.read"
	| "vehicles.create"
	| "vehicles.update"
	| "vehicles.delete"
	| "vehicles.availability"
	| "buyRequests.view"
	| "buyRequests.manage"
	| "enquiries.view"
	| "enquiries.manage"
	| "enquiries.assign"
	| "enquiries.followup"
	| "exchange.view"
	| "exchange.manage"
	| "exchange.valuation"
	| "exchange.assign"
	| "exchange.delete"
	| "customers.view"
	| "customers.view_history"
	| "testdrives.view"
	| "testdrives.manage"
	| "testdrives.reschedule"
	| "testdrives.cancel"
	| "testdrives.assign"
	| "staff.view"
	| "staff.create"
	| "staff.edit"
	| "staff.manage"
	| "reports.view"
	| "reports.export"
	| "testimonials.view"
	| "testimonials.create"
	| "testimonials.edit"
	| "testimonials.publish"
	| "testimonials.delete"
	| "settings.view"
	| "settings.manage";

export type UserPermissions = Partial<Record<PermissionKey, boolean>>;

export interface PermissionAction {
	key: PermissionKey;
	label: string;
	sensitive?: boolean;
}

export interface PermissionModule {
	moduleId: string;
	moduleName: string;
	actions: PermissionAction[];
}

export const PERMISSION_MATRIX: PermissionModule[] = [
	{
		moduleId: "dashboard",
		moduleName: "Dashboard",
		actions: [{ key: "dashboard.view", label: "View" }],
	},
	{
		moduleId: "vehicles",
		moduleName: "Vehicle Inventory",
		actions: [
			{ key: "vehicles.read", label: "View" },
			{ key: "vehicles.create", label: "Add" },
			{ key: "vehicles.update", label: "Edit" },
			{ key: "vehicles.delete", label: "Delete", sensitive: true },
			{ key: "vehicles.availability", label: "Change Availability" },
		],
	},
	{
		moduleId: "buyRequests",
		moduleName: "Buy Requests",
		actions: [
			{ key: "buyRequests.view", label: "View" },
			{ key: "buyRequests.manage", label: "Update Status" },
		],
	},
	{
		moduleId: "enquiries",
		moduleName: "Customer Enquiries",
		actions: [
			{ key: "enquiries.view", label: "View" },
			{ key: "enquiries.manage", label: "Update Status" },
			{ key: "enquiries.assign", label: "Assign Staff" },
			{ key: "enquiries.followup", label: "Manage Follow-ups" },
		],
	},
	{
		moduleId: "exchange",
		moduleName: "Sell Requests",
		actions: [
			{ key: "exchange.view", label: "View" },
			{ key: "exchange.manage", label: "Update Status" },
			{ key: "exchange.valuation", label: "Manage Valuation" },
			{ key: "exchange.assign", label: "Assign Staff" },
			{ key: "exchange.delete", label: "Delete / Archive", sensitive: true },
		],
	},
	{
		moduleId: "customers",
		moduleName: "Customer History",
		actions: [
			{ key: "customers.view", label: "View" },
			{ key: "customers.view_history", label: "View Full History" },
		],
	},
	{
		moduleId: "testdrives",
		moduleName: "Test Drives",
		actions: [
			{ key: "testdrives.view", label: "View" },
			{ key: "testdrives.manage", label: "Schedule" },
			{ key: "testdrives.reschedule", label: "Reschedule" },
			{ key: "testdrives.cancel", label: "Cancel" },
			{ key: "testdrives.assign", label: "Assign Staff" },
		],
	},
	{
		moduleId: "staff",
		moduleName: "Staff & Permissions",
		actions: [
			{ key: "staff.view", label: "View Staff" },
			{ key: "staff.create", label: "Add Staff", sensitive: true },
			{ key: "staff.edit", label: "Edit Staff", sensitive: true },
			{ key: "staff.manage", label: "Manage Permissions", sensitive: true },
		],
	},
	{
		moduleId: "reports",
		moduleName: "Reports",
		actions: [
			{ key: "reports.view", label: "View" },
			{ key: "reports.export", label: "Export", sensitive: true },
		],
	},
	{
		moduleId: "testimonials",
		moduleName: "Testimonials",
		actions: [
			{ key: "testimonials.view", label: "View" },
			{ key: "testimonials.create", label: "Create" },
			{ key: "testimonials.edit", label: "Edit" },
			{ key: "testimonials.publish", label: "Publish / Unpublish", sensitive: true },
			{ key: "testimonials.delete", label: "Delete", sensitive: true },
		],
	},
	{
		moduleId: "settings",
		moduleName: "Settings",
		actions: [
			{ key: "settings.view", label: "View" },
			{ key: "settings.manage", label: "Edit", sensitive: true },
		],
	},
];

export const DEFAULT_STAFF_PERMISSIONS: Record<PermissionKey, boolean> = {
	"dashboard.view": false,
	"vehicles.read": false,
	"vehicles.create": false,
	"vehicles.update": false,
	"vehicles.delete": false,
	"vehicles.availability": false,
	"buyRequests.view": false,
	"buyRequests.manage": false,
	"enquiries.view": false,
	"enquiries.manage": false,
	"enquiries.assign": false,
	"enquiries.followup": false,
	"exchange.view": false,
	"exchange.manage": false,
	"exchange.valuation": false,
	"exchange.assign": false,
	"exchange.delete": false,
	"testdrives.view": false,
	"testdrives.manage": false,
	"testdrives.reschedule": false,
	"testdrives.cancel": false,
	"testdrives.assign": false,
	"staff.view": false,
	"staff.create": false,
	"staff.edit": false,
	"staff.manage": false,
	"reports.view": false,
	"reports.export": false,
	"testimonials.view": false,
	"testimonials.create": false,
	"testimonials.edit": false,
	"testimonials.publish": false,
	"testimonials.delete": false,
	"customers.view": false,
	"customers.view_history": false,
	"settings.view": false,
	"settings.manage": false,
};

export const MANAGER_DEFAULT_PERMISSIONS: Record<PermissionKey, boolean> = {
	"dashboard.view": true,
	"vehicles.read": true,
	"vehicles.create": true,
	"vehicles.update": true,
	"vehicles.delete": true,
	"vehicles.availability": true,
	"buyRequests.view": true,
	"buyRequests.manage": true,
	"enquiries.view": true,
	"enquiries.manage": true,
	"enquiries.assign": true,
	"enquiries.followup": true,
	"exchange.view": true,
	"exchange.manage": true,
	"exchange.valuation": true,
	"exchange.assign": true,
	"exchange.delete": true,
	"testdrives.view": true,
	"testdrives.manage": true,
	"testdrives.reschedule": true,
	"testdrives.cancel": true,
	"testdrives.assign": true,
	"staff.view": true,
	"staff.create": true,
	"staff.edit": true,
	"staff.manage": true,
	"reports.view": true,
	"reports.export": true,
	"testimonials.view": true,
	"testimonials.create": true,
	"testimonials.edit": true,
	"testimonials.publish": true,
	"testimonials.delete": true,
	"customers.view": true,
	"customers.view_history": true,
	"settings.view": true,
	"settings.manage": true,
};
