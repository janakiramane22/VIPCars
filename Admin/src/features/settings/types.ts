export interface SettingsSectionItem {
	id: string;
	label: string;
	description: string;
}

export interface OperatingHourItem {
	day: string;
	isClosed: boolean;
	isVerified?: boolean;
	openTime: string;
	closeTime: string;
}

export interface NotificationRuleConfig {
	eventKey: string;
	label: string;
	inApp: boolean;
	email: boolean;
	whatsapp: boolean;
}

export const SETTINGS_SECTIONS: SettingsSectionItem[] = [
	{
		id: "business-profile",
		label: "Business Profile",
		description: "Dealership identity, logo preview, and public overview.",
	},
	{
		id: "contact-info",
		label: "Contact Information",
		description: "Verified primary phone and support channels.",
	},
	{
		id: "showroom-info",
		label: "Showroom Information",
		description: "Showroom location and map details.",
	},
	{
		id: "operating-hours",
		label: "Operating Hours",
		description: "Weekly dealership opening and closing schedule.",
	},
	{
		id: "regional-preferences",
		label: "Language & Regional",
		description: "Display language, INR currency, timezone, and date format.",
	},
	{
		id: "notifications",
		label: "Notification Preferences",
		description: "Event alerts across in-app, email, and WhatsApp channels.",
	},
	{
		id: "account-security",
		label: "Account & Security",
		description: "Active account status, password change, and session info.",
	},
	{
		id: "system-config",
		label: "System Configuration",
		description: "Vehicle ID convention and backend connection status.",
	},
	{
		id: "form-options",
		label: "Form Options",
		description:
			"Centrally managed dropdown options for Vehicle Details, Sell Requests, Finance, and Internal Notes.",
	},
];

export const INITIAL_OPERATING_HOURS: OperatingHourItem[] = [
	{ day: "Monday", isClosed: false, isVerified: true, openTime: "09:30", closeTime: "19:30" },
	{ day: "Tuesday", isClosed: false, isVerified: true, openTime: "09:30", closeTime: "19:30" },
	{ day: "Wednesday", isClosed: false, isVerified: true, openTime: "09:30", closeTime: "19:30" },
	{ day: "Thursday", isClosed: false, isVerified: true, openTime: "09:30", closeTime: "19:30" },
	{ day: "Friday", isClosed: false, isVerified: true, openTime: "09:30", closeTime: "19:30" },
	{ day: "Saturday", isClosed: false, isVerified: true, openTime: "09:30", closeTime: "19:30" },
	{ day: "Sunday", isClosed: true, isVerified: false, openTime: "", closeTime: "" },
];

export const INITIAL_NOTIFICATION_RULES: NotificationRuleConfig[] = [
	{ eventKey: "new_enquiry", label: "New customer enquiries", inApp: true, email: false, whatsapp: false },
	{ eventKey: "new_sell_exchange", label: "New Sell & Exchange requests", inApp: true, email: false, whatsapp: false },
	{ eventKey: "new_test_drive", label: "New Test Drive requests", inApp: true, email: false, whatsapp: false },
	{ eventKey: "vehicle_status_change", label: "Vehicle status changes", inApp: true, email: false, whatsapp: false },
	{ eventKey: "staff_account_change", label: "Staff account changes", inApp: true, email: false, whatsapp: false },
];
