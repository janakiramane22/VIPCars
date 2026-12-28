import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router";
import { Eye, ImagePlus, Info, Trash2 } from "lucide-react";
import {
	Button,
	Card,
	CardContent,
	CardHeader,
	ConfirmDialog,
	Input,
	Select,
	Textarea,
} from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import {
	TESTIMONIAL_CONTENT_MAX_LENGTH,
	TESTIMONIAL_TITLE_MAX_LENGTH,
	validateCustomerPhotoFile,
	validateTestimonialForm,
	type TestimonialFormErrors,
} from "../schema";
import styles from "../Testimonials.module.css";
import type { NormalizedTestimonial } from "../utils/formatters";
import { TestimonialPreviewCard } from "./TestimonialPreviewCard";

interface TestimonialFormState {
	customerName: string;
	vehiclePurchased: string;
	vehicleModel: string;
	purchaseDate: string;
	title: string;
	content: string;
	rating: string;
	language: "en" | "ta";
	status: string;
	customerConsentConfirmed: boolean;
}

interface PhotoPreviewState {
	file?: File;
	url: string;
	name: string;
	isRemote: boolean;
}

export interface TestimonialFormProps {
	mode: "create" | "edit";
	initialValues?: NormalizedTestimonial;
	isBackendConnected: boolean;
	canPublish: boolean;
	onSaved?: ((record: unknown) => void) | null;
}

export function TestimonialForm({
	mode,
	initialValues,
	isBackendConnected,
	canPublish,
	onSaved = null,
}: TestimonialFormProps) {
	const [values, setValues] = useState<TestimonialFormState>({
		customerName: initialValues?.customerName ?? "",
		vehiclePurchased: initialValues?.vehiclePurchased ?? "",
		vehicleModel: initialValues?.vehicleModel ?? "",
		purchaseDate: initialValues?.purchaseDate ?? "",
		title: initialValues?.title ?? "",
		content: initialValues?.content ?? "",
		rating:
			initialValues?.rating !== undefined && initialValues?.rating !== null
				? String(initialValues.rating)
				: "",
		language: initialValues?.language ?? "en",
		status: initialValues?.status ?? "Draft",
		customerConsentConfirmed: Boolean(initialValues?.customerConsentConfirmed),
	});
	const [errors, setErrors] = useState<TestimonialFormErrors>({});
	const [photoPreview, setPhotoPreview] = useState<PhotoPreviewState | null>(() =>
		initialValues?.photoUrl
			? {
					url: initialValues.photoUrl,
					name: "Current customer photo",
					isRemote: true,
				}
			: null,
	);
	const [photoError, setPhotoError] = useState<string | null>(null);
	const [showPreview, setShowPreview] = useState(false);
	const [pendingPublish, setPendingPublish] = useState<TestimonialFormState | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		return () => {
			if (photoPreview && !photoPreview.isRemote) {
				URL.revokeObjectURL(photoPreview.url);
			}
		};
	}, [photoPreview]);

	const handleFieldChange =
		(field: keyof TestimonialFormState) =>
		(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
			const target = event.target;
			const nextVal =
				target instanceof HTMLInputElement && target.type === "checkbox"
					? target.checked
					: target.value;
			setValues((prev) => ({ ...prev, [field]: nextVal }));
			if (errors[field]) {
				setErrors((prev) => ({ ...prev, [field]: undefined }));
			}
		};

	const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file) return;
		const validationError = validateCustomerPhotoFile(file);
		if (validationError) {
			setPhotoError(validationError);
			return;
		}
		setPhotoError(null);
		if (photoPreview && !photoPreview.isRemote) {
			URL.revokeObjectURL(photoPreview.url);
		}
		setPhotoPreview({
			file,
			url: URL.createObjectURL(file),
			name: file.name,
			isRemote: false,
		});
	};

	const handleRemovePhoto = () => {
		if (photoPreview && !photoPreview.isRemote) {
			URL.revokeObjectURL(photoPreview.url);
		}
		setPhotoPreview(null);
		setPhotoError(null);
	};

	const executeSave = async (targetValues: TestimonialFormState) => {
		const targetStatus = targetValues.status;
		if (!isBackendConnected) {
			setNotice(
				`Validation passed (${targetStatus}). Testimonial was not saved or published because backend database and image storage are not connected.`,
			);
			return;
		}

		if (targetStatus === "Published") {
			if (!canPublish) {
				setNotice(
					"Publishing requires Manager approval (testimonials.publish).",
				);
				return;
			}
			if (targetValues.customerConsentConfirmed !== true) {
				setErrors((prev) => ({
					...prev,
					customerConsentConfirmed:
						"Customer consent must be confirmed before publishing a testimonial.",
				}));
				return;
			}
		}

		setIsSaving(true);
		setNotice(null);
		try {
			const payload = {
				customerName: String(targetValues.customerName ?? "").trim(),
				vehiclePurchased: String(targetValues.vehiclePurchased ?? "").trim(),
				vehicleModel: String(targetValues.vehicleModel ?? "").trim(),
				purchaseDate: targetValues.purchaseDate || null,
				title: String(targetValues.title ?? "").trim(),
				content: String(targetValues.content ?? "").trim(),
				rating:
					targetValues.rating !== "" && targetValues.rating !== undefined
						? Number(targetValues.rating)
						: null,
				language: targetValues.language === "ta" ? "ta" : "en",
				status: targetStatus,
				customerConsentConfirmed: Boolean(
					targetValues.customerConsentConfirmed,
				),
				removePhoto: !photoPreview,
			};

			const targetId = initialValues?.id;
			const savedRecord =
				mode === "edit" && targetId
					? await apiClient.patch<{ id?: string }>(
							`/api/admin/testimonials/${encodeURIComponent(targetId)}`,
							payload,
						)
					: await apiClient.post<{ id?: string }>(
							"/api/admin/testimonials",
							payload,
						);

			const persistedId = savedRecord?.id ?? targetId;

			if (photoPreview?.file) {
				if (!persistedId) {
					setNotice(
						"Testimonial saved, but customer photo could not be uploaded because no testimonial ID was returned.",
					);
					if (onSaved) onSaved(savedRecord);
					return;
				}
				const formData = new FormData();
				formData.append("image", photoPreview.file);
				try {
					await apiClient.post(
						`/api/admin/testimonials/${encodeURIComponent(persistedId)}/image`,
						formData,
					);
				} catch (uploadErr: unknown) {
					setNotice(
						`Testimonial saved (${targetStatus}), but customer photo upload failed: ${(uploadErr instanceof Error ? uploadErr.message : null) || "Upload error."}`,
					);
					if (onSaved) onSaved(savedRecord);
					return;
				}
			}

			setNotice(`Testimonial saved (${targetStatus}).`);
			if (onSaved) {
				onSaved(savedRecord);
			}
		} catch (err: unknown) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to save testimonial. Please try again.",
			);
		} finally {
			setIsSaving(false);
		}
	};

	const submitWithStatus = (targetStatus?: string) => {
		const nextValues = targetStatus
			? { ...values, status: targetStatus }
			: values;
		if (targetStatus) {
			setValues(nextValues);
		}
		const result = validateTestimonialForm(nextValues);
		if (!result.valid) {
			setErrors(result.errors);
			setNotice(null);
			return;
		}
		setErrors({});
		if (nextValues.status === "Published") {
			setPendingPublish(nextValues);
			return;
		}
		void executeSave(nextValues);
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		submitWithStatus();
	};

	const handleConfirmPublish = () => {
		if (!pendingPublish) return;
		const nextValues = pendingPublish;
		setPendingPublish(null);
		void executeSave(nextValues);
	};

	const contentLength = values.content.length;
	const parsedRating =
		values.rating !== "" && values.rating !== undefined
			? Number(values.rating)
			: undefined;
	const vehicleRef = [values.vehiclePurchased, values.vehicleModel]
		.filter(Boolean)
		.join(" · ");

	return (
		<>
			<form onSubmit={handleSubmit} noValidate className={shared.formStack}>
				{notice && (
					<div role="status" className={shared.noticeBannerSurface}>
						<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
						<p>{notice}</p>
					</div>
				)}

				<Card>
					<CardHeader
						title="Customer Information"
						description="Only genuine customer details with explicit consent may be published. Customer photos are optional."
					/>
					<CardContent>
						<div className={shared.formFieldsStack}>
							<div className={shared.formGrid2}>
								<Input
									label="Customer name"
									required
									minLength={2}
									maxLength={100}
									placeholder="Enter genuine customer name"
									value={values.customerName}
									onChange={handleFieldChange("customerName")}
									error={errors.customerName}
								/>
								<Input
									label="Purchase date (optional)"
									type="date"
									value={values.purchaseDate}
									onChange={handleFieldChange("purchaseDate")}
									error={errors.purchaseDate}
								/>
								<Input
									label="Vehicle purchased (optional)"
									maxLength={100}
									placeholder="e.g. Tata"
									value={values.vehiclePurchased}
									onChange={handleFieldChange("vehiclePurchased")}
									error={errors.vehiclePurchased}
								/>
								<Input
									label="Vehicle model (optional)"
									maxLength={100}
									placeholder="e.g. Nexon XZ+"
									value={values.vehicleModel}
									onChange={handleFieldChange("vehicleModel")}
									error={errors.vehicleModel}
								/>
							</div>

							<div className={shared.detailField}>
								<span className={styles.fieldLabel}>
									Customer photo (optional)
								</span>
								<div className={styles.photoRow}>
									{photoPreview ? (
										<div className={styles.photoPreviewBox}>
											<img
												src={photoPreview.url}
												alt={photoPreview.name}
												className={styles.avatar}
											/>
											<span className={styles.photoName}>
												{photoPreview.name}
											</span>
											<label className={styles.replaceLabel}>
												Replace
												<input
													type="file"
													accept="image/jpeg,image/png,image/webp"
													onChange={handlePhotoChange}
													className="sr-only"
												/>
											</label>
											<button
												type="button"
												onClick={handleRemovePhoto}
												aria-label="Remove customer photo"
												className={styles.removePhotoBtn}
											>
												<Trash2 size={16} aria-hidden="true" />
											</button>
										</div>
									) : (
										<label className={styles.selectPhotoLabel}>
											<ImagePlus size={16} aria-hidden="true" />
											<span>Select customer photo</span>
											<input
												type="file"
												accept="image/jpeg,image/png,image/webp"
												onChange={handlePhotoChange}
												className="sr-only"
											/>
										</label>
									)}
									<p className={styles.fieldHint}>
										JPEG, PNG, or WebP up to 2 MB. Local preview only — persistent storage requires backend object storage.
									</p>
								</div>
								{photoError && (
									<p role="alert" className={styles.errorText}>
										{photoError}
									</p>
								)}
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader
						title="Testimonial Content"
						description="Preserve the customer's authentic feedback without altering its meaning."
					/>
					<CardContent>
						<div className={shared.formFieldsStack}>
							<div className={styles.contentTitleRow}>
								<Input
									label="Testimonial title (optional)"
									maxLength={TESTIMONIAL_TITLE_MAX_LENGTH}
									placeholder="Short headline if provided"
									value={values.title}
									onChange={handleFieldChange("title")}
									error={errors.title}
								/>
								<Select
									label="Language"
									options={[
										{ label: "English", value: "en" },
										{ label: "Tamil", value: "ta" },
									]}
									value={values.language}
									onChange={handleFieldChange("language")}
									error={errors.language}
								/>
							</div>

							<div className={shared.detailField}>
								<Textarea
									label="Testimonial text"
									rows={4}
									required
									minLength={10}
									maxLength={TESTIMONIAL_CONTENT_MAX_LENGTH}
									placeholder="Enter genuine customer feedback..."
									value={values.content}
									onChange={handleFieldChange("content")}
									error={errors.content}
								/>
								<p className={styles.charCount}>
									{contentLength} / {TESTIMONIAL_CONTENT_MAX_LENGTH}
								</p>
							</div>

							<div className={shared.formGrid2}>
								<Select
									label="Rating (optional)"
									options={[
										{ label: "No rating provided", value: "" },
										{ label: "5 — Excellent", value: "5" },
										{ label: "4 — Very Good", value: "4" },
										{ label: "3 — Good", value: "3" },
										{ label: "2 — Fair", value: "2" },
										{ label: "1 — Poor", value: "1" },
									]}
									value={values.rating}
									onChange={handleFieldChange("rating")}
									error={errors.rating}
								/>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader
						title="Publishing & Consent"
						description="Newly created testimonials default to Draft. Publishing requires Manager permission."
					/>
					<CardContent>
						<div className={shared.formFieldsStack}>
							<div className={shared.formGrid2}>
								<Select
									label="Publication status"
									options={[
										{ label: "Draft (not publicly visible)", value: "Draft" },
										{
											label: canPublish
												? "Published (eligible for public website)"
												: "Published (Manager permission required)",
											value: "Published",
										},
										{
											label: "Unpublished (removed from public display)",
											value: "Unpublished",
										},
									]}
									value={values.status}
									onChange={handleFieldChange("status")}
									error={errors.status}
								/>
							</div>

							<label className={styles.consentRow}>
								<input
									type="checkbox"
									checked={values.customerConsentConfirmed}
									onChange={handleFieldChange("customerConsentConfirmed")}
									className={styles.consentCheckbox}
								/>
								<span>
									Customer has explicitly consented to displaying their name, feedback, and photo (if provided) on the public VIP CARS website.
								</span>
							</label>
							{errors.customerConsentConfirmed && (
								<p role="alert" className={styles.errorText}>
									{errors.customerConsentConfirmed}
								</p>
							)}
						</div>
					</CardContent>
				</Card>

				{showPreview && (
					<TestimonialPreviewCard
						customerName={values.customerName}
						photoUrl={photoPreview?.url ?? null}
						title={values.title}
						content={values.content}
						rating={parsedRating}
						vehicleReference={vehicleRef || undefined}
						language={values.language}
					/>
				)}

				<div className={shared.formActions}>
					<div className={shared.filterActions}>
						<Link to="/testimonials" className={shared.secondaryLinkBtn}>
							Cancel
						</Link>
						<Button
							type="button"
							variant="secondary"
							leftIcon={<Eye size={16} aria-hidden="true" />}
							onClick={() => setShowPreview((prev) => !prev)}
						>
							{showPreview ? "Hide Preview" : "Preview"}
						</Button>
					</div>

					<div className={shared.filterActions}>
						<Button
							type="button"
							variant="secondary"
							disabled={isSaving}
							onClick={() => submitWithStatus("Draft")}
						>
							{isSaving
								? "Saving…"
								: mode === "create"
									? "Save Draft"
									: "Save Changes"}
						</Button>
						<Button
							type="button"
							variant="primary"
							disabled={!canPublish || isSaving}
							title={
								canPublish
									? "Validate and publish testimonial"
									: "Publishing requires Manager permission (testimonials.publish)"
							}
							onClick={() => submitWithStatus("Published")}
						>
							{isSaving ? "Saving…" : "Publish"}
						</Button>
					</div>
				</div>
			</form>

			<ConfirmDialog
				open={Boolean(pendingPublish)}
				title="Confirm Testimonial Publication?"
				description={
					pendingPublish
						? `Are you sure you want to publish ${pendingPublish.customerName}'s testimonial? Actual public website publishing requires backend integration.`
						: ""
				}
				confirmLabel="Confirm Publish"
				tone="primary"
				onConfirm={handleConfirmPublish}
				onCancel={() => setPendingPublish(null)}
			/>
		</>
	);
}
