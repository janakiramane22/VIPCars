import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, X } from "lucide-react";
import { apiClient } from "../../services/apiClient";
import {
	buildDynamicSelectOptions,
	FALLBACK_FORM_OPTIONS,
	useFormOptions,
	type DynamicSelectOption,
} from "../../services/useFormOptions";
import type { BadgeVariant } from "../../types/common";
import type { FormOptionItem } from "../../types/settings";
import { formatIndianDate } from "../../features/enquiries/utils/formatters";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Input } from "./Input";
import { Select } from "./Select";
import { Textarea } from "./Textarea";
import styles from "./AddNoteModal.module.css";

export const ACTIVITY_TYPE_OPTIONS = [
	"Customer Requirement",
	"Phone Call",
	"WhatsApp Discussion",
	"Vehicle Inspection",
	"Finance Discussion",
	"Internal Review",
	"Valuation Discussion",
	"Other",
] as const;

export interface LatestNotePreview {
	id?: string;
	activityType?: string;
	note?: string;
	nextAction?: string;
	followUpDate?: string | null;
	followUpStatus?: string | null;
	followUpState?: string | null;
	activeFollowUp?: { noteId?: string } | null;
}

export interface AddNoteModalProps {
	open: boolean;
	requestLabel: string;
	notesEndpoint: string;
	latestNote?: LatestNotePreview | null;
	canManage?: boolean;
	onClose: () => void;
	onSaved?: () => Promise<unknown> | void;
}

function getFollowUpVariant(state: string): BadgeVariant {
	if (state === "Overdue") return "error";
	if (state === "Due Today" || state === "Pending") return "accent";
	if (state === "Completed") return "success";
	return "neutral";
}

export function getEnabledActivitySelectOptions(
	configuredOptions?: FormOptionItem<string | number>[],
): DynamicSelectOption[] {
	return buildDynamicSelectOptions({
		configuredOptions,
		fallbackOptions: FALLBACK_FORM_OPTIONS.internalNoteActivityTypes,
		preserveCurrentValue: false,
	});
}

export function resolveNewNoteActivityType(
	enabledSelectOptions: DynamicSelectOption[],
	currentValue: string,
	hasUserSelected = false,
): string {
	const firstEnabled = enabledSelectOptions[0]?.value ?? "";
	if (!firstEnabled) return "";
	if (
		hasUserSelected &&
		currentValue &&
		enabledSelectOptions.some((opt) => opt.value === currentValue)
	) {
		return currentValue;
	}
	return firstEnabled;
}

export function AddNoteModal({
	open,
	requestLabel,
	notesEndpoint,
	latestNote = null,
	canManage = true,
	onClose,
	onSaved,
}: AddNoteModalProps) {
	const { formOptions } = useFormOptions({ scope: "admin", enabled: open });
	const [activityType, setActivityType] = useState("");
	const hasUserSelectedRef = useRef(false);
	const [note, setNote] = useState("");
	const [nextAction, setNextAction] = useState("");
	const [followUpDate, setFollowUpDate] = useState("");
	const [followUpStatus, setFollowUpStatus] = useState("Pending");
	const [error, setError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const activitySelectOptions = useMemo(
		() =>
			getEnabledActivitySelectOptions(
				formOptions.internalNoteActivityTypes,
			),
		[formOptions.internalNoteActivityTypes],
	);
	const hasEnabledActivityTypes = activitySelectOptions.length > 0;

	useEffect(() => {
		if (!open) {
			hasUserSelectedRef.current = false;
			return;
		}
		setActivityType((prev) =>
			resolveNewNoteActivityType(
				activitySelectOptions,
				prev,
				hasUserSelectedRef.current,
			),
		);
	}, [open, activitySelectOptions]);

	useEffect(() => {
		if (!open) return undefined;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape" && !isSubmitting) onClose();
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [open, isSubmitting, onClose]);

	if (!open) return null;

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!canManage || isSubmitting) return;
		if (
			!hasEnabledActivityTypes ||
			!activityType.trim() ||
			!activitySelectOptions.some((opt) => opt.value === activityType)
		) {
			setError(
				"No enabled activity type is available. Please enable at least one activity type in Settings → Form Options.",
			);
			return;
		}
		const trimmed = note.trim();
		if (!trimmed) {
			setError("Note content is required.");
			return;
		}
		if (trimmed.length > 1000) {
			setError("Note cannot exceed 1000 characters.");
			return;
		}
		setIsSubmitting(true);
		setError(null);
		try {
			await apiClient.post(notesEndpoint, {
				activityType,
				note: trimmed,
				nextAction: nextAction.trim(),
				followUpDate: followUpDate || "",
				followUpStatus: followUpDate ? followUpStatus : undefined,
			});
			hasUserSelectedRef.current = false;
			setActivityType(activitySelectOptions[0]?.value ?? "");
			setNote("");
			setNextAction("");
			setFollowUpDate("");
			setFollowUpStatus("Pending");
			await onSaved?.();
			onClose();
		} catch (err: unknown) {
			setError(err instanceof Error ? err.message : "Unable to save note.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleCompleteActive = async () => {
		const targetNoteId = latestNote?.activeFollowUp?.noteId || latestNote?.id;
		if (!canManage || !targetNoteId || isSubmitting) return;
		setIsSubmitting(true);
		setError(null);
		try {
			await apiClient.patch(`${notesEndpoint}/${encodeURIComponent(targetNoteId)}`, {
				followUpStatus: "Completed",
			});
			await onSaved?.();
			onClose();
		} catch (err: unknown) {
			setError(
				err instanceof Error
					? err.message
					: "Unable to update follow-up status.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div
			className={styles.backdrop}
			role="dialog"
			aria-modal="true"
			aria-label={`Internal note for ${requestLabel}`}
			onClick={() => !isSubmitting && onClose()}
		>
			<div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
				<div className={styles.header}>
					<div>
						<h3 className={styles.title}>Internal Note &amp; Follow-up</h3>
						{requestLabel && <p className={styles.subtitle}>{requestLabel}</p>}
					</div>
					<button
						type="button"
						className={styles.closeBtn}
						aria-label="Close note dialog"
						onClick={() => !isSubmitting && onClose()}
					>
						<X size={16} aria-hidden="true" />
					</button>
				</div>

				<div className={styles.body}>
					{latestNote && (
						<div className={styles.previewBox}>
							<div className={styles.previewTop}>
								<span className={styles.previewType}>{latestNote.activityType}</span>
								{latestNote.followUpState && (
									<Badge variant={getFollowUpVariant(latestNote.followUpState)}>
										{latestNote.followUpState}
										{latestNote.followUpDate
											? ` · ${formatIndianDate(latestNote.followUpDate)}`
											: ""}
									</Badge>
								)}
							</div>
							<p className={styles.previewText}>{latestNote.note}</p>
							{latestNote.nextAction && (
								<p className={styles.previewMeta}>
									Next action: {latestNote.nextAction}
								</p>
							)}
							{canManage &&
								(latestNote.activeFollowUp ||
									(latestNote.followUpDate &&
										latestNote.followUpStatus === "Pending")) && (
									<div className={styles.previewActions}>
										<Button
											type="button"
											size="sm"
											variant="secondary"
											leftIcon={<CheckCircle2 size={14} aria-hidden="true" />}
											disabled={isSubmitting}
											onClick={handleCompleteActive}
										>
											Mark Follow-up Complete
										</Button>
									</div>
								)}
						</div>
					)}

					<form onSubmit={handleSubmit} className={styles.form}>
						<Select
							label="Activity Type"
							value={activityType}
							disabled={!canManage || isSubmitting || !hasEnabledActivityTypes}
							onChange={(e) => {
								hasUserSelectedRef.current = true;
								setActivityType(e.target.value);
								if (error) setError(null);
							}}
							options={
								hasEnabledActivityTypes
									? activitySelectOptions
									: [
											{
												label: "No enabled activity types available",
												value: "",
											},
										]
							}
						/>
						{!hasEnabledActivityTypes && (
							<p className={styles.errorText} role="alert">
								No activity types are currently enabled in Settings → Form Options. Enable at least one activity type to add a new note.
							</p>
						)}
						<Textarea
							label="Note *"
							rows={3}
							maxLength={1000}
							required
							disabled={!canManage || isSubmitting}
							placeholder="Record customer discussion, vehicle observation, or next step..."
							value={note}
							onChange={(e) => {
								setNote(e.target.value);
								if (error) setError(null);
							}}
						/>
						<Input
							label="Next Action (optional)"
							maxLength={300}
							disabled={!canManage || isSubmitting}
							placeholder="e.g., Schedule showroom inspection"
							value={nextAction}
							onChange={(e) => setNextAction(e.target.value)}
						/>
						<div className={styles.grid2}>
							<Input
								label="Follow-up Date (optional)"
								type="date"
								disabled={!canManage || isSubmitting}
								value={followUpDate}
								onChange={(e) => {
									setFollowUpDate(e.target.value);
									if (!e.target.value) setFollowUpStatus("Pending");
								}}
							/>
							{followUpDate && (
								<Select
									label="Follow-up Status"
									value={followUpStatus}
									disabled={!canManage || isSubmitting}
									onChange={(e) => setFollowUpStatus(e.target.value)}
									options={[
										{ label: "Pending", value: "Pending" },
										{ label: "Completed", value: "Completed" },
									]}
								/>
							)}
						</div>

						{error && (
							<p className={styles.errorText} role="alert">
								{error}
							</p>
						)}

						<div className={styles.footer}>
							<Button
								type="button"
								variant="secondary"
								size="sm"
								disabled={isSubmitting}
								onClick={onClose}
							>
								Cancel
							</Button>
							<Button
								type="submit"
								size="sm"
								disabled={!canManage || isSubmitting || !hasEnabledActivityTypes}
							>
								{isSubmitting ? "Saving…" : "Save Note"}
							</Button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
