export interface SellRequestFilterState {
	search: string;
	status: string;
	brand: string;
	requestType?: string;
}

export const DEFAULT_SELL_REQUEST_FILTERS: SellRequestFilterState = {
	search: "",
	status: "All",
	brand: "All",
};

export const SELL_REQUEST_STATUS_OPTIONS = [
	"Pending",
	"Under Review",
	"Enquiry",
	"Verified",
	"Rejected",
	"Converted to Inventory",
] as const;

export const INSPECTION_STATUS_OPTIONS = [
	"Not Scheduled",
	"Scheduled",
	"In Progress",
	"Completed",
] as const;
