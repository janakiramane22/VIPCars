export interface OperatingDay {
	day: string;
	isClosed: boolean;
	openTime: string;
	closeTime: string;
}

export interface NotificationRule {
	key: string;
	label: string;
	enabled: boolean;
	channel: string;
}

export interface DealershipSettings {
	businessProfile: {
		dealershipName: string;
		showroomName: string;
		businessDescription: string;
		logoUrl: string | null;
	};
	contactInfo: {
		primaryPhone: string;
		secondaryPhones: string[];
		whatsappNumber: string;
		email: string;
		instagramUrl: string;
		youtubeUrl: string;
	};
	showroomInfo: {
		addressLine: string;
		city: string;
		state: string;
		country: string;
		pinCode: string;
		landmark: string;
		googleMapsUrl: string;
	};
	operatingHours: {
		days: OperatingDay[];
	};
	notifications: {
		rules: NotificationRule[];
	};
	regionalPreferences: {
		language: string;
		currency: string;
		timezone: string;
	};
}

export interface FormOptionItem<T extends string | number = string | number> {
	value: T;
	label: string;
	labelTa: string;
	order: number;
	enabled?: boolean;
}

export interface FormOptionsPayload {
	updatedAt?: string;
	fuelTypes: FormOptionItem<string>[];
	transmissions: FormOptionItem<string>[];
	bodyTypes: FormOptionItem<string>[];
	vehicleCategories: FormOptionItem<string>[];
	vehicleConditions: FormOptionItem<string>[];
	financeTenures: FormOptionItem<number>[];
	financeRates: FormOptionItem<number>[];
	employmentTypes: FormOptionItem<string>[];
	incomeRanges: FormOptionItem<string>[];
}
