export interface FollowUpItem {
	id: string;
	module: "sell" | "finance" | "buy" | string;
	requestId: string;
	activityType: string;
	customerName: string;
	note: string;
	followUpDate: string;
	followUpState: "Overdue" | "Upcoming" | "Due Today" | string;
	to: string;
}

export interface FollowUpSummary {
	totalPending: number | null;
	overdue: number | null;
	dueToday: number | null;
	upcoming: number | null;
}

export interface DashboardFollowUpsResponse {
	summary: FollowUpSummary;
	overdueItems: FollowUpItem[];
	upcomingItems: FollowUpItem[];
}
