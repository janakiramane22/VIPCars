export interface ReportFilterValues {
	preset: string;
	startDate: string;
	endDate: string;
	category: string;
}

export interface ReportFilterErrors {
	preset?: string;
	startDate?: string;
	endDate?: string;
	category?: string;
}

export function validateReportFilters(values: ReportFilterValues): {
	valid: boolean;
	errors: ReportFilterErrors;
} {
	const errors: ReportFilterErrors = {};
	const startDate = String(values.startDate ?? "").trim();
	const endDate = String(values.endDate ?? "").trim();

	if (!startDate) errors.startDate = "Start date is required.";
	if (!endDate) errors.endDate = "End date is required.";
	if (startDate && endDate && endDate < startDate) {
		errors.endDate = "End date cannot be earlier than start date.";
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}
