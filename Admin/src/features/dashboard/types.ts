export interface RecentVehicleRow {
	id: string;
	make: string;
	model: string;
	variant: string;
	name: string;
	year: string | number;
	priceFormatted: string;
	status: string;
	thumbnailUrl: string | null;
	addedDateFormatted: string;
}

export interface RecentUnifiedRequestRow {
	key: string;
	id: string;
	customerName: string;
	contact: string;
	requestType: string;
	vehicleLabel: string;
	rawTimestamp: string;
	dateFormatted: string;
	status: string;
	to: string;
}

export interface RecentActivityEvent {
	id: string;
	category: string;
	summary: string;
	timestamp: string;
	dateFormatted: string;
	to?: string;
}
