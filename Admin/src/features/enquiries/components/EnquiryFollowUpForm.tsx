import { type ChangeEvent, type FormEvent, useState } from "react";
import { Info, Lock } from "lucide-react";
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

const ENQUIRY_STATUS_OPTIONS = [
	{ label: "New", value: "New" },
	{ label: "Contacted", value: "Contacted" },
	{ label: "In Progress", value: "In Progress" },
	{ label: "Follow-up Required", value: "Follow-up Required" },
	{ label: "Completed", value: "Completed" },
	{ label: "Not Interested", value: "Not Interested" },
];

const ENQUIRY_PRIORITY_OPTIONS = [
	{ label: "High", value: "High" },
	{ label: "Normal", value: "Normal" },
	{ label: "Low", value: "Low" },
];

export interface EnquiryFollowUpFormValues {
	status: string;
	priority: string;
	nextFollowUpDate: string;
	followUpNotes: string;
}

export type EnquiryFollowUpFormErrors = Partial<
	Record<keyof EnquiryFollowUpFormValues, string>
>;

export interface EnquiryFollowUpFormProps {
	enquiryId: string;
	initialStatus?: string;
	initialPriority?: string;
	initialNextFollowUpDate?: string;
	initialFollowUpNotes?: string;
	isBackendConnected: boolean;
	canUpdateFollowUp: boolean;
	onUpdated?: () => void;
}

function validateEnquiryFollowUp(values: EnquiryFollowUpFormValues): {
	valid: boolean;
	errors: EnquiryFollowUpFormErrors;
} {
	const errors: EnquiryFollowUpFormErrors = {};
	const today = getTodayIsoDate();
	const nextDate = values.nextFollowUpDate.trim();
	const notes = values.followUpNotes.trim();

	if (!values.status.trim()) {
		errors.status = "Enquiry status is required.";
	}
	if (!values.priority.trim()) {
		errors.priority = "Priority is required.";
	}
	if (nextDate && nextDate < today) {
		errors.nextFollowUpDate = "Next follow-up date cannot be earlier than today.";
	}
	if (values.status === "Follow-up Required" && !nextDate) {
		errors.nextFollowUpDate =
			"Next follow-up date is required when status is Follow-up Required.";
	}
	if (notes.length > 1000) {
		errors.followUpNotes = "Follow-up notes cannot exceed 1000 characters.";
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}

export function EnquiryFollowUpForm({
	enquiryId,
	initialStatus = "New",
	initialPriority = "Normal",
	initialNextFollowUpDate = "",
	initialFollowUpNotes = "",
	isBackendConnected,
	canUpdateFollowUp,
	onUpdated,
}: EnquiryFollowUpFormProps) {
	const [values, setValues] = useState<EnquiryFollowUpFormValues>({
		status: initialStatus,
		priority: initialPriority,
		nextFollowUpDate: initialNextFollowUpDate,
		followUpNotes: initialFollowUpNotes,
	});
	const [errors, setErrors] = useState<EnquiryFollowUpFormErrors>({});
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	// Legacy /enquiries/:id follow-up persistence endpoint is not yet defined in the API contract.
	const hasVerifiedPersistenceContract = false;
	const isFormDisabled = !canUpdateFollowUp || isSubmitting;
	const isSaveDisabled =
		isFormDisabled || !isBackendConnected || !hasVerifiedPersistenceContract;

	const handleFieldChange =
		(field: keyof EnquiryFollowUpFormValues) =>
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
			if (errorMessage) setErrorMessage(null);
			if (notice) setNotice(null);
		};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!canUpdateFollowUp) {
			setErrorMessage(
				"You do not have enquiries.manage permission to update enquiry follow-ups.",
			);
			return;
		}

		const result = validateEnquiryFollowUp(values);
		if (!result.valid) {
			setErrors(result.errors);
			setNotice(null);
			return;
		}

		setErrors({});
		setErrorMessage(null);
		setIsSubmitting(true);

		try {
			if (!isBackendConnected || !hasVerifiedPersistenceContract) {
				setNotice(
					`Validation passed for enquiry ${enquiryId}. Saving is unavailable because no enquiry follow-up persistence endpoint is connected.`,
				);
				return;
			}
			onUpdated?.();
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Follow-up & Status Update"
				description="Update enquiry status, priority, and next scheduled follow-up."
			/>
			<CardContent>
				<form
					onSubmit={handleSubmit}
					noValidate
					className={shared.formFieldsStack}
					aria-label={`Follow-up form for enquiry ${enquiryId}`}
				>
					{!canUpdateFollowUp && (
						<div className={shared.boundaryNotice}>
							<Lock
								size={16}
								className={shared.boundaryIcon}
								aria-hidden="true"
							/>
							<p>
								Read-only view. Updating enquiry follow-ups requires
								enquiries.manage permission.
							</p>
						</div>
					)}

					{!hasVerifiedPersistenceContract && (
						<div role="status" className={shared.noticeBanner}>
							<Info
								size={16}
								className={shared.boundaryIcon}
								aria-hidden="true"
							/>
							<p>
								Enquiry follow-up persistence is currently unavailable for this
								legacy module because no backend update endpoint is defined.
							</p>
						</div>
					)}

					{errorMessage && (
						<div role="alert" className={shared.boundaryNotice}>
							<p>{errorMessage}</p>
						</div>
					)}

					{notice && (
						<div role="status" className={shared.noticeBanner}>
							<Info
								size={16}
								className={shared.boundaryIcon}
								aria-hidden="true"
							/>
							<p>{notice}</p>
						</div>
					)}

					<div className={shared.formGrid2}>
						<Select
							label="Enquiry status"
							required
							options={ENQUIRY_STATUS_OPTIONS}
							disabled={isFormDisabled}
							value={values.status}
							onChange={handleFieldChange("status")}
							error={errors.status}
						/>
						<Select
							label="Priority"
							required
							options={ENQUIRY_PRIORITY_OPTIONS}
							disabled={isFormDisabled}
							value={values.priority}
							onChange={handleFieldChange("priority")}
							error={errors.priority}
						/>
						<Input
							label="Next follow-up date"
							type="date"
							min={getTodayIsoDate()}
							disabled={isFormDisabled}
							hint="Required when status is Follow-up Required."
							value={values.nextFollowUpDate}
							onChange={handleFieldChange("nextFollowUpDate")}
							error={errors.nextFollowUpDate}
						/>
					</div>

					<Textarea
						label="Follow-up notes"
						rows={3}
						maxLength={1000}
						placeholder="Record customer call summary or next action..."
						disabled={isFormDisabled}
						value={values.followUpNotes}
						onChange={handleFieldChange("followUpNotes")}
						error={errors.followUpNotes}
					/>

					<div className={shared.formActionsEnd}>
						<Button
							type="submit"
							variant="primary"
							disabled={isSaveDisabled}
							title={
								!canUpdateFollowUp
									? "Requires enquiries.manage permission"
									: !isBackendConnected || !hasVerifiedPersistenceContract
										? "Follow-up persistence endpoint is not connected"
										: "Save follow-up update"
							}
						>
							{isSubmitting ? "Saving…" : "Save Follow-up"}
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
