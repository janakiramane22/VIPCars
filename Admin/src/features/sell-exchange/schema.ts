export interface SellRequestReviewValues {
	status: string;
	inspectionStatus?: string;
	estimatedValueInr?: string | number | null;
	finalOfferInr?: string | number | null;
	valuationNotes?: string;
	nextFollowUpDate?: string;
	followUpNotes?: string;
	rejectionReason?: string;
}

export type SellRequestReviewErrors = Partial<Record<keyof SellRequestReviewValues, string>>;

export function validateSellRequestReview(values: SellRequestReviewValues): {
	valid: boolean;
	errors: SellRequestReviewErrors;
} {
	const errors: SellRequestReviewErrors = {};
	const rejectionReason = String(values.rejectionReason ?? "").trim();
	const valuationNotes = String(values.valuationNotes ?? "").trim();
	const followUpNotes = String(values.followUpNotes ?? "").trim();

	if (values.status === "Rejected" && !rejectionReason) {
		errors.rejectionReason =
			"Please provide a rejection reason when rejecting a request.";
	}
	if (rejectionReason.length > 500) {
		errors.rejectionReason =
			"Rejection reason cannot exceed 500 characters.";
	}

	if (
		values.estimatedValueInr !== "" &&
		values.estimatedValueInr !== undefined &&
		values.estimatedValueInr !== null
	) {
		const est = Number(values.estimatedValueInr);
		if (Number.isNaN(est) || est <= 0) {
			errors.estimatedValueInr = "Valuation amount must be greater than zero.";
		}
	}

	if (
		values.finalOfferInr !== "" &&
		values.finalOfferInr !== undefined &&
		values.finalOfferInr !== null
	) {
		const offer = Number(values.finalOfferInr);
		if (Number.isNaN(offer) || offer <= 0) {
			errors.finalOfferInr = "Valuation amount must be greater than zero.";
		}
	}

	if (valuationNotes.length > 1000) {
		errors.valuationNotes = "Valuation notes cannot exceed 1000 characters.";
	}
	if (followUpNotes.length > 1000) {
		errors.followUpNotes = "Follow-up notes cannot exceed 1000 characters.";
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}

export function validateRejectionReason(reason: unknown): string | null {
	const trimmed = String(reason ?? "").trim();
	if (!trimmed) {
		return "Please provide a reason for rejecting this sell request.";
	}
	if (trimmed.length > 500) {
		return "Rejection reason cannot exceed 500 characters.";
	}
	return null;
}
