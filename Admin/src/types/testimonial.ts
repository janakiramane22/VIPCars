export type TestimonialStatus = "Draft" | "Published" | "Unpublished";

export interface TestimonialRecord {
	id: string;
	customerName: string;
	vehicleModel?: string;
	vehiclePurchased?: string;
	title: string;
	content: string;
	language: "en" | "ta";
	status: TestimonialStatus;
	customerConsentConfirmed: boolean;
	photoUrl?: string | null;
	createdAt?: string;
	updatedAt?: string;
}
