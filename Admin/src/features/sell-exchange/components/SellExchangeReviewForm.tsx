import { useState, type ChangeEvent, type FormEvent } from "react";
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
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import { normalizeSellRequestStatus } from "../utils/formatters";
import {
	validateSellRequestReview,
	type SellRequestReviewErrors,
	type SellRequestReviewValues,
} from "../schema";
import {
	INSPECTION_STATUS_OPTIONS,
	SELL_REQUEST_STATUS_OPTIONS,
} from "../types";

const STATUS_OPTIONS = SELL_REQUEST_STATUS_OPTIONS.map((s) => ({
	label: s,
	value: s,
}));
const INSPECTION_OPTIONS = INSPECTION_STATUS_OPTIONS.map((s) => ({
	label: s,
	value: s,
}));

export interface SellExchangeReviewFormProps {
	requestId: string;
	initialStatus?: string;
	initialInspectionStatus?: string;
	initialEstimatedValueInr?: string | number | null;
	initialFinalOfferInr?: string | number | null;
	initialValuationNotes?: string;
	initialNextFollowUpDate?: string;
	initialFollowUpNotes?: string;
	initialRejectionReason?: string;
	isBackendConnected: boolean;
	canUpdateRequest: boolean;
	canManageValuation: boolean;
	onUpdated?: (updated: unknown) => void;
}

export function SellExchangeReviewForm({
	requestId,
	initialStatus = "Pending",
	initialInspectionStatus = "Not Scheduled",
	initialEstimatedValueInr,
	initialFinalOfferInr,
	initialValuationNotes = "",
	initialNextFollowUpDate = "",
	initialFollowUpNotes = "",
	initialRejectionReason = "",
	isBackendConnected,
	canUpdateRequest,
	canManageValuation,
	onUpdated,
}: SellExchangeReviewFormProps) {
	const [values, setValues] = useState<SellRequestReviewValues>({
		status: normalizeSellRequestStatus(initialStatus),
		inspectionStatus: initialInspectionStatus,
		estimatedValueInr: initialEstimatedValueInr ?? "",
		finalOfferInr: initialFinalOfferInr ?? "",
		valuationNotes: initialValuationNotes,
		nextFollowUpDate: initialNextFollowUpDate,
		followUpNotes: initialFollowUpNotes,
		rejectionReason: initialRejectionReason,
	});
	const [errors, setErrors] = useState<SellRequestReviewErrors>({});
	const [notice, setNotice] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState(false);

	const handleFieldChange =
		(field: keyof SellRequestReviewValues) =>
		(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
			const nextValue = event.target.value;
			setValues((prev) => ({ ...prev, [field]: nextValue }));
			if (errors[field]) {
				setErrors((prev) => ({ ...prev, [field]: undefined }));
			}
		};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = validateSellRequestReview(values);
		if (!result.valid) {
			setErrors(result.errors);
			setNotice(null);
			return;
		}
		setErrors({});
		if (!isBackendConnected) {
			setNotice(
				"Validation passed. Request status, valuation figures, and follow-up notes were not saved because backend persistence is not connected.",
			);
			return;
		}

		setIsSaving(true);
		setNotice(null);
		try {
			const updated = await apiClient.patch(
				`/sell-requests/${encodeURIComponent(requestId)}`,
				{
					status: values.status,
					inspectionStatus: values.inspectionStatus,
					estimatedValueInr:
						values.estimatedValueInr !== "" && values.estimatedValueInr !== null
							? Number(values.estimatedValueInr)
							: null,
					finalOfferInr:
						values.finalOfferInr !== "" && values.finalOfferInr !== null
							? Number(values.finalOfferInr)
							: null,
					valuationNotes: String(values.valuationNotes ?? "").trim(),
					nextFollowUpDate: values.nextFollowUpDate || null,
					followUpNotes: String(values.followUpNotes ?? "").trim(),
					rejectionReason:
						values.status === "Rejected"
							? String(values.rejectionReason ?? "").trim()
							: null,
				},
			);
			setNotice("Sell request updated.");
			if (onUpdated) {
				onUpdated(updated);
			}
		} catch (err: unknown) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to update sell request. Please try again.",
			);
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Review, Valuation & Follow-up"
				description="Original customer submission fields remain preserved. Valuations stay pending until verified by authorised dealership management."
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
							label="Request status"
							required
							options={STATUS_OPTIONS}
							disabled={!canUpdateRequest || isSaving}
							value={values.status}
							onChange={handleFieldChange("status")}
							error={errors.status}
						/>
						<Select
							label="Inspection status"
							options={INSPECTION_OPTIONS}
							disabled={!canManageValuation || isSaving}
							value={values.inspectionStatus}
							onChange={handleFieldChange("inspectionStatus")}
						/>
					</div>

					{values.status === "Rejected" && (
						<Textarea
							label="Rejection reason"
							required
							rows={2}
							maxLength={500}
							placeholder="State why this request is being rejected..."
							disabled={!canUpdateRequest || isSaving}
							value={values.rejectionReason}
							onChange={handleFieldChange("rejectionReason")}
							error={errors.rejectionReason}
						/>
					)}

					<div className={shared.formGrid2}>
						<Input
							label="Estimated value (INR)"
							type="number"
							min={1}
							placeholder="Pending inspection"
							disabled={!canManageValuation || isSaving}
							hint="Do not invent or auto-calculate valuations."
							value={values.estimatedValueInr ?? ""}
							onChange={handleFieldChange("estimatedValueInr")}
							error={errors.estimatedValueInr}
						/>
						<Input
							label="Final offer (INR)"
							type="number"
							min={1}
							placeholder="Pending approval"
							disabled={!canManageValuation || isSaving}
							value={values.finalOfferInr ?? ""}
							onChange={handleFieldChange("finalOfferInr")}
							error={errors.finalOfferInr}
						/>
					</div>

					<Textarea
						label="Valuation notes"
						rows={2}
						maxLength={1000}
						placeholder="Record inspection observations and valuation rationale..."
						disabled={!canManageValuation || isSaving}
						value={values.valuationNotes}
						onChange={handleFieldChange("valuationNotes")}
						error={errors.valuationNotes}
					/>

					<div className={shared.formGrid2}>
						<Input
							label="Next follow-up date"
							type="date"
							disabled={!canUpdateRequest || isSaving}
							value={values.nextFollowUpDate}
							onChange={handleFieldChange("nextFollowUpDate")}
						/>
					</div>

					<Textarea
						label="Follow-up notes"
						rows={3}
						maxLength={1000}
						placeholder="Record customer call/WhatsApp updates..."
						disabled={!canUpdateRequest || isSaving}
						value={values.followUpNotes}
						onChange={handleFieldChange("followUpNotes")}
						error={errors.followUpNotes}
					/>

					<div className={shared.formActionsEnd}>
						<Button
							type="submit"
							variant="primary"
							disabled={!canUpdateRequest || isSaving}
						>
							{isSaving ? "Saving…" : "Save Request Update"}
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
