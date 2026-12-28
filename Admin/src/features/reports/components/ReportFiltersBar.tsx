import { type ChangeEvent, type FormEvent, useState } from "react";
import { Search, X } from "lucide-react";
import { Button, Card, CardContent, Input, Select } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { formatIndianDate } from "../../enquiries/utils/formatters";
import styles from "../Reports.module.css";
import {
	type ReportFilterErrors,
	type ReportFilterValues,
	validateReportFilters,
} from "../schema";
import { REPORT_CATEGORIES } from "../types";
import { computePresetDates } from "../utils/datePresets";

const PRESET_OPTIONS = [
	{ label: "Last 7 days", value: "last-7-days" },
	{ label: "Last 30 days", value: "last-30-days" },
	{ label: "This month", value: "this-month" },
	{ label: "Custom range", value: "custom" },
];

const CATEGORY_OPTIONS = [
	{ label: "All report categories", value: "all" },
	...REPORT_CATEGORIES.map((c) => ({ label: c.title, value: c.id })),
];

export interface ReportFiltersBarProps {
	appliedFilters: ReportFilterValues;
	onApply: (filters: ReportFilterValues) => void;
	onClear: () => void;
}

export function ReportFiltersBar({
	appliedFilters,
	onApply,
	onClear,
}: ReportFiltersBarProps) {
	const [values, setValues] = useState<ReportFilterValues>(appliedFilters);
	const [errors, setErrors] = useState<ReportFilterErrors>({});

	const handlePresetChange = (event: ChangeEvent<HTMLSelectElement>) => {
		const nextPreset = event.target.value;
		if (nextPreset !== "custom") {
			const range = computePresetDates(nextPreset);
			setValues((prev) => ({
				...prev,
				preset: nextPreset,
				startDate: range.startDate,
				endDate: range.endDate,
			}));
			setErrors({});
		} else {
			setValues((prev) => ({ ...prev, preset: nextPreset }));
		}
	};

	const handleDateChange =
		(field: "startDate" | "endDate") => (event: ChangeEvent<HTMLInputElement>) => {
			const nextVal = event.target.value;
			setValues((prev) => ({ ...prev, preset: "custom", [field]: nextVal }));
			if (errors[field] || errors.endDate) {
				setErrors({});
			}
		};

	const handleClearClick = () => {
		const defaults = computePresetDates("last-30-days");
		setValues({
			preset: "last-30-days",
			startDate: defaults.startDate,
			endDate: defaults.endDate,
			category: "all",
		});
		setErrors({});
		onClear();
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = validateReportFilters(values);
		if (!result.valid) {
			setErrors(result.errors);
			return;
		}
		setErrors({});
		onApply(values);
	};

	return (
		<Card>
			<CardContent>
				<form onSubmit={handleSubmit} noValidate className={shared.filterForm}>
					<div className={shared.filterGrid4}>
						<Select
							label="Date range"
							options={PRESET_OPTIONS}
							value={values.preset}
							onChange={handlePresetChange}
							error={errors.preset}
						/>
						<Input
							label="Start date"
							type="date"
							required
							value={values.startDate}
							onChange={handleDateChange("startDate")}
							error={errors.startDate}
						/>
						<Input
							label="End date"
							type="date"
							required
							value={values.endDate}
							onChange={handleDateChange("endDate")}
							error={errors.endDate}
						/>
						<Select
							label="Report category"
							options={CATEGORY_OPTIONS}
							value={values.category}
							onChange={(e) =>
								setValues((prev) => ({ ...prev, category: e.target.value }))
							}
							error={errors.category}
						/>
					</div>

					<div className={shared.filterFooter}>
						<p className={shared.filterCount}>
							Selected period:{" "}
							<span className={styles.periodValue}>
								{formatIndianDate(appliedFilters.startDate)} –{" "}
								{formatIndianDate(appliedFilters.endDate)}
							</span>
						</p>
						<div className={shared.filterActions}>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								leftIcon={<X size={16} aria-hidden="true" />}
								onClick={handleClearClick}
							>
								Clear Filters
							</Button>
							<Button
								type="submit"
								variant="secondary"
								size="sm"
								leftIcon={<Search size={16} aria-hidden="true" />}
							>
								Apply Filters
							</Button>
						</div>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
