import { type ChangeEvent, type FormEvent, useState } from "react";
import { Info } from "lucide-react";
import {
	Button,
	Card,
	CardContent,
	CardHeader,
	Input,
	Select,
	Textarea,
} from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import { getTodayIsoDate } from "../../../utils/validation";
import {
	type TestDriveSchedulingErrors,
	type TestDriveSchedulingValues,
	validateTestDriveScheduling,
} from "../schema";
import { TEST_DRIVE_STATUS_OPTIONS, type TestDriveStatus } from "../types";

const STATUS_OPTIONS = TEST_DRIVE_STATUS_OPTIONS.map((s) => ({
	label: s,
	value: s,
}));

export interface TestDriveSchedulingFormProps {
	initialStatus?: TestDriveStatus;
	initialConfirmedDate?: string;
	initialConfirmedTime?: string;
	initialAssignedStaffId?: string;
	initialFollowUpDate?: string;
	initialRescheduleReason?: string;
	initialCancellationReason?: string;
	initialInternalNotes?: string;
	isBackendConnected: boolean;
	canManageSchedule: boolean;
	canAssignStaff: boolean;
}

export function TestDriveSchedulingForm({
	initialStatus = "New",
	initialConfirmedDate = "",
	initialConfirmedTime = "",
	initialAssignedStaffId = "",
	initialFollowUpDate = "",
	initialRescheduleReason = "",
	initialCancellationReason = "",
	initialInternalNotes = "",
	isBackendConnected,
	canManageSchedule,
	canAssignStaff,
}: TestDriveSchedulingFormProps) {
	const [values, setValues] = useState<TestDriveSchedulingValues>({
		status: initialStatus,
		confirmedDate: initialConfirmedDate,
		confirmedTime: initialConfirmedTime,
		assignedStaffId: initialAssignedStaffId,
		followUpDate: initialFollowUpDate,
		rescheduleReason: initialRescheduleReason,
		cancellationReason: initialCancellationReason,
		internalNotes: initialInternalNotes,
	});
	const [errors, setErrors] = useState<TestDriveSchedulingErrors>({});
	const [notice, setNotice] = useState<string | null>(null);

	const handleFieldChange =
		(field: keyof TestDriveSchedulingValues) =>
		(
			event: ChangeEvent<
				HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
			>,
		) => {
			const nextValue = event.target.value;
			setValues((prev) => ({ ...prev, [field]: nextValue }));
			if (errors[field]) {
				setErrors((prev) => ({ ...prev, [field]: undefined }));
			}
		};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = validateTestDriveScheduling(values);
		if (!result.valid) {
			setErrors(result.errors);
			setNotice(null);
			return;
		}
		setErrors({});
		if (!isBackendConnected) {
			setNotice(
				"Validation passed. Appointment confirmation, rescheduling, cancellation, and staff assignment were not saved because no backend API is connected.",
			);
			return;
		}
		setNotice(
			"Backend API integration for updating test drive scheduling will execute here.",
		);
	};

	return (
		<Card>
			<CardHeader
				title="Scheduling & Appointment Control"
				description="Appointments are confirmed only after authorised staff verify vehicle availability and set a confirmed slot."
			/>
			<CardContent>
				<form
					onSubmit={handleSubmit}
					noValidate
					className={shared.formFieldsStack}
				>
					{notice && (
						<div role="status" className={shared.noticeBanner}>
							<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
							<p>{notice}</p>
						</div>
					)}

					<div className={shared.formGrid2}>
						<Select
							label="Scheduling status"
							required
							options={STATUS_OPTIONS}
							disabled={!canManageSchedule}
							value={values.status}
							onChange={handleFieldChange("status")}
							error={errors.status}
						/>
						<Select
							label="Assign staff member"
							options={[
								{ label: "Unassigned (staff list unavailable)", value: "" },
							]}
							disabled={!canAssignStaff}
							hint={
								canAssignStaff
									? "Staff roster loads from backend."
									: "Only Manager can assign staff."
							}
							value={values.assignedStaffId}
							onChange={handleFieldChange("assignedStaffId")}
							error={errors.assignedStaffId}
						/>
						<Input
							label="Confirmed date"
							type="date"
							min={getTodayIsoDate()}
							disabled={!canManageSchedule}
							hint="Must not be earlier than today."
							value={values.confirmedDate}
							onChange={handleFieldChange("confirmedDate")}
							error={errors.confirmedDate}
						/>
						<Input
							label="Confirmed time"
							type="time"
							disabled={!canManageSchedule}
							hint="Required when status is Scheduled."
							value={values.confirmedTime}
							onChange={handleFieldChange("confirmedTime")}
							error={errors.confirmedTime}
						/>
						<Input
							label="Follow-up date"
							type="date"
							disabled={!canManageSchedule}
							value={values.followUpDate}
							onChange={handleFieldChange("followUpDate")}
							error={errors.followUpDate}
						/>
					</div>

					<Textarea
						label="Reschedule reason"
						rows={2}
						maxLength={500}
						placeholder="Required when status is Reschedule Requested..."
						disabled={!canManageSchedule}
						value={values.rescheduleReason}
						onChange={handleFieldChange("rescheduleReason")}
						error={errors.rescheduleReason}
					/>
					<Textarea
						label="Cancellation reason"
						rows={2}
						maxLength={500}
						placeholder="Required when status is Cancelled..."
						disabled={!canManageSchedule}
						value={values.cancellationReason}
						onChange={handleFieldChange("cancellationReason")}
						error={errors.cancellationReason}
					/>
					<Textarea
						label="Internal notes"
						rows={3}
						maxLength={1000}
						placeholder="Driver verification, showroom bay notes, or follow-up summary..."
						disabled={!canManageSchedule}
						value={values.internalNotes}
						onChange={handleFieldChange("internalNotes")}
						error={errors.internalNotes}
					/>

					<div className={shared.formActionsEnd}>
						<Button
							type="submit"
							variant="primary"
							disabled={!canManageSchedule}
						>
							Validate Schedule Update
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
