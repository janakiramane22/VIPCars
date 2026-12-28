import { type FormEvent, useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import { type OperatingHourError, validateOperatingHours } from "../schema";
import styles from "../Settings.module.css";
import { INITIAL_OPERATING_HOURS, type OperatingHourItem } from "../types";
import { SettingsFormFeedback } from "./SettingsFormFeedback";

function buildBaseline(initialData: OperatingHourItem[] | null): OperatingHourItem[] {
	if (!Array.isArray(initialData) || initialData.length === 0) {
		return INITIAL_OPERATING_HOURS;
	}
	return initialData.map((row) => ({ ...row }));
}

export interface OperatingHoursSectionProps {
	initialData?: OperatingHourItem[] | null;
	canManage: boolean;
	isBackendConnected: boolean;
	onSaved?: (() => void) | null;
}

export function OperatingHoursSection({
	initialData = null,
	canManage,
	isBackendConnected,
	onSaved = null,
}: OperatingHoursSectionProps) {
	const initialBaseline = useMemo(
		() => buildBaseline(initialData),
		[initialData],
	);
	const [baseline, setBaseline] = useState<OperatingHourItem[]>(initialBaseline);
	const [hours, setHours] = useState<OperatingHourItem[]>(initialBaseline);
	const [dayErrors, setDayErrors] = useState<OperatingHourError[]>([]);
	const [notice, setNotice] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const isDirty = JSON.stringify(hours) !== JSON.stringify(baseline);

	const updateDay = (index: number, patch: Partial<OperatingHourItem>) => {
		setHours((prev) =>
			prev.map((row, idx) => (idx === index ? { ...row, ...patch } : row)),
		);
		if (dayErrors[index]) {
			setDayErrors((prev) => {
				const next = [...prev];
				next[index] = {};
				return next;
			});
		}
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = validateOperatingHours(hours);
		if (!result.valid) {
			setDayErrors(result.dayErrors);
			setNotice(null);
			return;
		}
		setDayErrors([]);
		if (!isBackendConnected) {
			setNotice(
				"Validation passed. Operating hours were not saved because no backend API is connected.",
			);
			return;
		}

		setIsSubmitting(true);
		setNotice(null);
		try {
			await apiClient.patch("/api/admin/settings/operating-hours", { hours });
			setBaseline(hours);
			setNotice("Operating hours saved.");
			if (onSaved) onSaved();
		} catch (err) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to save operating hours. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Showroom Operating Hours"
				description="Daily showroom schedule. Open/close times are validated before saving."
			/>
			<CardContent>
				<form
					onSubmit={handleSubmit}
					noValidate
					className={shared.formFieldsStack}
				>
					<div className={styles.hoursList}>
						{hours.map((row, index) => {
							const err = dayErrors[index];
							const rangeError = err?.openTime || err?.closeTime;
							return (
								<div key={row.day} className={styles.hourRow}>
									<span className={styles.hourDay}>{row.day}</span>
									<label className={styles.hourClosedToggle}>
										<input
											type="checkbox"
											checked={!row.isClosed}
											disabled={!canManage || isSubmitting}
											onChange={(e) =>
												updateDay(index, { isClosed: !e.target.checked })
											}
										/>
										<span>{row.isClosed ? "Closed" : "Open"}</span>
									</label>
									{row.isClosed ? (
										<span className={styles.hourClosedLabel}>
											Showroom closed
										</span>
									) : (
										<div className={styles.hourInputs}>
											<input
												type="time"
												aria-label={`${row.day} opening time`}
												value={row.openTime}
												disabled={!canManage || isSubmitting}
												onChange={(e) =>
													updateDay(index, { openTime: e.target.value })
												}
												className={styles.timeInput}
											/>
											<span className={styles.hourSep}>to</span>
											<input
												type="time"
												aria-label={`${row.day} closing time`}
												value={row.closeTime}
												disabled={!canManage || isSubmitting}
												onChange={(e) =>
													updateDay(index, { closeTime: e.target.value })
												}
												className={styles.timeInput}
											/>
										</div>
									)}
									{rangeError && (
										<p role="alert" className={styles.hourError}>
											{rangeError}
										</p>
									)}
								</div>
							);
						})}
					</div>

					<SettingsFormFeedback
						isDirty={isDirty}
						canManage={canManage}
						isSubmitting={isSubmitting}
						notice={notice}
						onReset={() => {
							setHours(baseline);
							setDayErrors([]);
							setNotice(null);
						}}
					/>
				</form>
			</CardContent>
		</Card>
	);
}
