export const TESTIMONIAL_CONTENT_MAX_LENGTH = 800;
export const TESTIMONIAL_TITLE_MAX_LENGTH = 120;
export const MAX_PHOTO_SIZE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_PHOTO_MIME_TYPES = [
	"image/jpeg",
	"image/png",
	"image/webp",
] as const;

export interface TestimonialFormValues {
	customerName?: string;
	vehiclePurchased?: string;
	vehicleModel?: string;
	purchaseDate?: string;
	title?: string;
	content?: string;
	rating?: string | number;
	language?: "en" | "ta";
	status?: string;
	customerConsentConfirmed?: boolean;
}

export type TestimonialFormErrors = Partial<Record<keyof TestimonialFormValues, string>>;

export function validateCustomerPhotoFile(file: File): string | null {
	if (!ALLOWED_PHOTO_MIME_TYPES.includes(file.type as (typeof ALLOWED_PHOTO_MIME_TYPES)[number])) {
		return "Unsupported image format. Please select a JPEG, PNG, or WebP file.";
	}
	if (file.size > MAX_PHOTO_SIZE_BYTES) {
		return "Image exceeds the 2 MB maximum file size.";
	}
	return null;
}

export function validateTestimonialForm(values: TestimonialFormValues): {
	valid: boolean;
	errors: TestimonialFormErrors;
} {
	const errors: TestimonialFormErrors = {};
	const customerName = String(values.customerName ?? "").trim();
	const vehiclePurchased = String(values.vehiclePurchased ?? "").trim();
	const vehicleModel = String(values.vehicleModel ?? "").trim();
	const title = String(values.title ?? "").trim();
	const content = String(values.content ?? "").trim();

	if (customerName.length < 2) {
		errors.customerName = "Customer name must be at least 2 characters.";
	} else if (customerName.length > 100) {
		errors.customerName = "Customer name cannot exceed 100 characters.";
	}

	if (vehiclePurchased.length > 100) {
		errors.vehiclePurchased = "Vehicle name cannot exceed 100 characters.";
	}
	if (vehicleModel.length > 100) {
		errors.vehicleModel = "Vehicle model cannot exceed 100 characters.";
	}
	if (title.length > TESTIMONIAL_TITLE_MAX_LENGTH) {
		errors.title = `Title cannot exceed ${TESTIMONIAL_TITLE_MAX_LENGTH} characters.`;
	}

	if (content.length < 10) {
		errors.content = "Testimonial text must be at least 10 characters.";
	} else if (content.length > TESTIMONIAL_CONTENT_MAX_LENGTH) {
		errors.content = `Testimonial text cannot exceed ${TESTIMONIAL_CONTENT_MAX_LENGTH} characters.`;
	}

	if (values.rating !== "" && values.rating !== undefined) {
		const r = Number(values.rating);
		if (!Number.isInteger(r) || r < 1 || r > 5) {
			errors.rating = "Rating must be between 1 and 5.";
		}
	}

	if (values.status === "Published" && !values.customerConsentConfirmed) {
		errors.customerConsentConfirmed =
			"Customer consent must be confirmed before publishing a testimonial.";
	}

	return { valid: Object.keys(errors).length === 0, errors };
}
