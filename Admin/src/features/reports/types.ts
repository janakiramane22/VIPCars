export type ReportCategoryId =
	| "inventory"
	| "sales"
	| "enquiries"
	| "sell-exchange"
	| "test-drives"
	| "staff-activity";

export interface ReportCategoryMeta {
	id: ReportCategoryId;
	title: string;
	description: string;
}

export interface ReportChartPoint {
	label: string;
	value: number;
}

export interface ReportBundle {
	inventory: {
		totalInventory: number | null;
		availableVehicles: number | null;
		soldVehicles: number | null;
		statusDistribution: Array<{ status: string; count: number }>;
		additionsOverTime: ReportChartPoint[];
	};
	sales: {
		totalVehiclesSold: number | null;
		soldInDateRange: number | null;
		averageActualSellingPriceInr: number | null;
		salesByModel: ReportChartPoint[];
		salesByPriceRange: ReportChartPoint[];
		salesTrendsOverTime: ReportChartPoint[];
	};
	enquiries: {
		totalEnquiries: number | null;
		assignedCount: number | null;
		unassignedCount: number | null;
		byCategory: Array<{ category: string; count: number }>;
		byStatus: Array<{ status: string; count: number }>;
		byPriority: Array<{ priority: string; count: number }>;
		overTime: ReportChartPoint[];
		followUpEventsCount: number | null;
	};
	sellExchange: {
		totalSellRequests: number | null;
		totalExchangeRequests: number | null;
		assignedCount: number | null;
		unassignedCount: number | null;
		byStatus: Array<{ status: string; count: number }>;
		byInspectionStatus: Array<{ status: string; count: number }>;
		valuationEventsCount: number | null;
		overTime: ReportChartPoint[];
	};
	testDrives: {
		totalRequests: number | null;
		scheduledConfirmedCount: number | null;
		completedCount: number | null;
		cancelledCount: number | null;
		rescheduledCount: number | null;
		byStatus: Array<{ status: string; count: number }>;
		staffAssignmentDistribution: ReportChartPoint[];
		overTime: ReportChartPoint[];
	};
	staffActivity: {
		totalRecordedActions: number | null;
		vehicleUpdates: number | null;
		enquiryUpdates: number | null;
		exchangeUpdates: number | null;
		testDriveUpdates: number | null;
		permissionChanges: number | null;
		actionsByStaff: ReportChartPoint[];
	};
}

export const REPORT_CATEGORIES: ReportCategoryMeta[] = [
	{
		id: "inventory",
		title: "Inventory Reports",
		description: "Stock counts, availability distribution, and additions over time.",
	},
	{
		id: "sales",
		title: "Sales Reports",
		description: "Completed vehicle sales, actual selling prices, and model demand.",
	},
	{
		id: "enquiries",
		title: "Customer Enquiry Reports",
		description: "Enquiry volume by category, status, priority, and staff assignment.",
	},
	{
		id: "sell-exchange",
		title: "Sell & Exchange Reports",
		description: "Sell vs. exchange volume, inspection progress, and valuation activity.",
	},
	{
		id: "test-drives",
		title: "Test Drive Reports",
		description: "Confirmed appointments, completions, cancellations, and reschedules.",
	},
	{
		id: "staff-activity",
		title: "Staff Activity Reports",
		description: "Verified audit-log actions across inventory, enquiries, and permissions.",
	},
];
