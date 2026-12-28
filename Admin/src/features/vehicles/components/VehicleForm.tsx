import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router";
import {
	ArrowLeft,
	ArrowRight,
	ImagePlus,
	Info,
	Star,
	Trash2,
} from "lucide-react";
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	Input,
	Select,
	Textarea,
} from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import {
	buildDynamicSelectOptions,
	FALLBACK_FORM_OPTIONS,
	useFormOptions,
} from "../../../services/useFormOptions";
import shared from "../../../styles/AdminFeature.module.css";
import type { MediaImage } from "../../../types/media";
import type { PrivateSellerDetails } from "../../../types/vehicle";
import {
	AVAILABILITY_OPTIONS,
	validateVehicleForm,
	type VehicleFormErrors,
	type VehicleFormValues,
} from "../schema";
import styles from "./VehicleForm.module.css";

const CURRENT_YEAR = new Date().getFullYear();
const ALLOWED_IMAGE_MIME_TYPES = new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
]);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

type ExistingMediaEntry = {
	kind: "existing";
	key: string;
	id: string | null;
	url: string;
	name: string;
};

type NewMediaEntry = {
	kind: "new";
	key: string;
	name: string;
	file: File;
	previewUrl: string;
};

type MediaEntry = ExistingMediaEntry | NewMediaEntry;

function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
	if (toIndex < 0 || toIndex >= list.length || fromIndex === toIndex) {
		return list;
	}
	const next = [...list];
	const [moved] = next.splice(fromIndex, 1);
	next.splice(toIndex, 0, moved);
	return next;
}

function toExistingMediaItem(img: MediaImage, index: number): ExistingMediaEntry {
	return {
		kind: "existing",
		key: img.id ?? img.url ?? `existing-${index}`,
		id: img.id ?? null,
		url: img.url,
		name: img.name || `Photo ${index + 1}`,
	};
}

export interface VehicleFormProps {
	mode: "create" | "edit";
	initialValues?: VehicleFormValues & { id?: string };
	sourceSellRequestId?: string | null;
	importedPhotos?: MediaImage[];
	privateSeller?: PrivateSellerDetails | null;
	onValidatePrivateSeller?: (() => boolean) | null;
	isBackendConnected: boolean;
	canSubmit: boolean;
	canManageMechanicVerification?: boolean;
	onSaved?: ((record: unknown) => void) | null;
}

interface VehicleFormState {
	make: string;
	model: string;
	variant: string;
	manufacturingYear: string | number;
	registrationYear: string | number;
	vehicleId: string;
	fuelType: string;
	transmission: string;
	bodyType: string;
	kilometresDriven: string | number;
	ownersCount: string | number;
	colour: string;
	registrationLocation: string;
	sellingPriceInr: string | number;
	originalPriceInr: string | number;
	description: string;
	additionalNotes: string;
	availability: string;
	isMechanicVerified: boolean;
}

export function VehicleForm({
	mode,
	initialValues,
	sourceSellRequestId = null,
	importedPhotos = [],
	privateSeller = null,
	onValidatePrivateSeller = null,
	isBackendConnected,
	canSubmit,
	canManageMechanicVerification = false,
	onSaved = null,
}: VehicleFormProps) {
	const { formOptions } = useFormOptions({ scope: "public" });
	const preserveExistingSelection =
		mode === "edit" || Boolean(sourceSellRequestId);

	const [values, setValues] = useState<VehicleFormState>(() => ({
		make: "",
		model: "",
		variant: "",
		vehicleId: "",
		fuelType: "Petrol",
		transmission: "Manual",
		bodyType: "",
		colour: "",
		registrationLocation: "",
		description: "",
		additionalNotes: "",
		availability: "Available",
		isMechanicVerified: false,
		...(initialValues as Partial<VehicleFormState> | undefined),
		manufacturingYear: initialValues?.manufacturingYear ?? "",
		registrationYear: initialValues?.registrationYear ?? "",
		kilometresDriven: initialValues?.kilometresDriven ?? "",
		ownersCount: initialValues?.ownersCount ?? 1,
		sellingPriceInr: initialValues?.sellingPriceInr ?? "",
		originalPriceInr: initialValues?.originalPriceInr ?? "",
	}));
	const [errors, setErrors] = useState<VehicleFormErrors>({});

	const fuelOptions = useMemo(
		() =>
			buildDynamicSelectOptions({
				configuredOptions: formOptions.fuelTypes,
				fallbackOptions: FALLBACK_FORM_OPTIONS.fuelTypes,
				currentValue: values.fuelType,
				preserveCurrentValue: preserveExistingSelection,
			}),
		[formOptions.fuelTypes, values.fuelType, preserveExistingSelection],
	);
	const transmissionOptions = useMemo(
		() =>
			buildDynamicSelectOptions({
				configuredOptions: formOptions.transmissions,
				fallbackOptions: FALLBACK_FORM_OPTIONS.transmissions,
				currentValue: values.transmission,
				preserveCurrentValue: preserveExistingSelection,
			}),
		[
			formOptions.transmissions,
			values.transmission,
			preserveExistingSelection,
		],
	);
	const bodyTypeOptions = useMemo(
		() =>
			buildDynamicSelectOptions({
				configuredOptions: formOptions.bodyTypes,
				fallbackOptions: FALLBACK_FORM_OPTIONS.bodyTypes,
				currentValue: values.bodyType,
				includeEmptyLabel: "Not specified",
				preserveCurrentValue: preserveExistingSelection,
			}),
		[formOptions.bodyTypes, values.bodyType, preserveExistingSelection],
	);
	const [mediaItems, setMediaItems] = useState<MediaEntry[]>(() =>
		(importedPhotos || []).map(toExistingMediaItem),
	);
	const [createdVehicleId, setCreatedVehicleId] = useState<string | null>(null);
	const [imageError, setImageError] = useState<string | null>(null);
	const [submissionNotice, setSubmissionNotice] = useState<string | null>(null);
	const [isSaving, setIsSaving] = useState(false);
	const activePreviewUrlsRef = useRef(new Set<string>());
	const clientIdSeqRef = useRef(0);

	useEffect(() => {
		const urlsRef = activePreviewUrlsRef.current;
		return () => {
			for (const url of urlsRef) {
				URL.revokeObjectURL(url);
			}
			urlsRef.clear();
		};
	}, []);

	const handleFieldChange =
		(field: keyof VehicleFormState) =>
		(event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
			const nextValue = event.target.value;
			setValues((prev) => ({ ...prev, [field]: nextValue }));
			if (errors[field]) {
				setErrors((prev) => ({ ...prev, [field]: undefined }));
			}
		};

	const handleImageSelect = (event: ChangeEvent<HTMLInputElement>) => {
		const files = event.target.files;
		if (!files || files.length === 0) return;
		const validPreviews: NewMediaEntry[] = [];
		const rejected: string[] = [];

		for (const file of Array.from(files)) {
			if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
				rejected.push(`${file.name} (unsupported format; use JPEG, PNG, or WebP)`);
				continue;
			}
			if (file.size > MAX_IMAGE_SIZE_BYTES) {
				rejected.push(`${file.name} (exceeds 5 MB limit)`);
				continue;
			}
			clientIdSeqRef.current += 1;
			const previewUrl = URL.createObjectURL(file);
			activePreviewUrlsRef.current.add(previewUrl);
			validPreviews.push({
				kind: "new",
				key: `new-${clientIdSeqRef.current}-${file.name}-${file.size}-${file.lastModified}`,
				name: file.name,
				file,
				previewUrl,
			});
		}

		if (validPreviews.length > 0) {
			setMediaItems((prev) => [...prev, ...validPreviews]);
		}
		setImageError(
			rejected.length > 0
				? `Some files were not added: ${rejected.join("; ")}`
				: null,
		);
		event.target.value = "";
	};

	const handleRemoveMedia = (key: string) => {
		setMediaItems((prev) => {
			const target = prev.find((item) => item.key === key);
			if (target?.kind === "new" && target.previewUrl) {
				URL.revokeObjectURL(target.previewUrl);
				activePreviewUrlsRef.current.delete(target.previewUrl);
			}
			return prev.filter((item) => item.key !== key);
		});
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = validateVehicleForm(values);
		const sellerValid = onValidatePrivateSeller
			? onValidatePrivateSeller()
			: true;
		if (!result.valid || !sellerValid) {
			setErrors(result.errors);
			setSubmissionNotice(null);
			return;
		}
		setErrors({});
		if (!isBackendConnected) {
			setSubmissionNotice(
				"Form validation passed. No record was saved because backend persistence, authentication, and image storage are not connected yet.",
			);
			return;
		}

		setIsSaving(true);
		setSubmissionNotice(null);
		try {
			const existingItems = mediaItems.filter(
				(item): item is ExistingMediaEntry => item.kind === "existing",
			);
			const newItems = mediaItems.filter(
				(item): item is NewMediaEntry => item.kind === "new",
			);

			const payload: Record<string, unknown> = {
				...values,
				bodyType: String(values.bodyType ?? "").trim(),
				vehicleId: String(values.vehicleId ?? "").trim().toUpperCase(),
				manufacturingYear: Number(values.manufacturingYear),
				registrationYear: Number(values.registrationYear),
				kilometresDriven: Number(values.kilometresDriven),
				ownersCount: Number(values.ownersCount),
				sellingPriceInr: Number(values.sellingPriceInr),
				originalPriceInr:
					values.originalPriceInr !== "" &&
					values.originalPriceInr !== undefined
						? Number(values.originalPriceInr)
						: null,
				sourceSellRequestId: sourceSellRequestId || undefined,
				privateSeller:
					!sourceSellRequestId && privateSeller !== undefined
						? privateSeller
						: undefined,
				retainedImageIds: existingItems.map((item) => item.id ?? item.url),
			};
			if (canManageMechanicVerification) {
				payload.isMechanicVerified = Boolean(values.isMechanicVerified);
			} else {
				delete payload.isMechanicVerified;
			}

			const effectiveMode =
				mode === "edit" || createdVehicleId ? "edit" : "create";
			const targetId =
				initialValues?.id || createdVehicleId || String(payload.vehicleId);
			let savedRecord =
				effectiveMode === "edit"
					? await apiClient.patch<{ id?: string; vehicleId?: string; images?: MediaImage[] }>(
							`/vehicles/${encodeURIComponent(targetId)}`,
							payload,
						)
					: await apiClient.post<{ id?: string; vehicleId?: string; images?: MediaImage[] }>(
							"/vehicles",
							payload,
						);

			const persistedId = savedRecord?.id || savedRecord?.vehicleId || targetId;
			if (mode === "create" && persistedId && !createdVehicleId) {
				setCreatedVehicleId(persistedId);
			}

			if (newItems.length > 0 && persistedId) {
				const formData = new FormData();
				for (const item of newItems) {
					if (item.file) {
						formData.append("images", item.file);
					}
				}
				const uploadRes = await apiClient.post<{ uploaded?: MediaImage[]; images?: MediaImage[] }>(
					`/vehicles/${encodeURIComponent(persistedId)}/images`,
					formData,
				);

				const uploadedList = Array.isArray(uploadRes?.uploaded)
					? uploadRes.uploaded
					: Array.isArray(uploadRes?.images)
						? uploadRes.images.slice(-newItems.length)
						: [];

				let uploadCursor = 0;
				const finalOrderedIds: string[] = [];
				const finalMediaItems: MediaEntry[] = [];

				for (const item of mediaItems) {
					if (item.kind === "existing") {
						const key = item.id ?? item.url;
						if (key) finalOrderedIds.push(key);
						finalMediaItems.push(item);
					} else {
						const uploaded = uploadedList[uploadCursor];
						uploadCursor += 1;
						if (uploaded) {
							finalOrderedIds.push(uploaded.id ?? uploaded.url);
							finalMediaItems.push(toExistingMediaItem(uploaded, finalMediaItems.length));
						}
					}
				}

				const needsReorder = mediaItems.some(
					(item, idx) =>
						item.kind === "new" &&
						idx < mediaItems.length - newItems.length,
				);

				if (needsReorder && finalOrderedIds.length > 0) {
					savedRecord = await apiClient.patch<{ id?: string; vehicleId?: string; images?: MediaImage[] }>(
						`/vehicles/${encodeURIComponent(persistedId)}`,
						{ retainedImageIds: finalOrderedIds },
					);
				}

				for (const item of newItems) {
					if (item.previewUrl) {
						URL.revokeObjectURL(item.previewUrl);
						activePreviewUrlsRef.current.delete(item.previewUrl);
					}
				}

				if (Array.isArray(savedRecord?.images) && needsReorder) {
					setMediaItems(savedRecord.images.map(toExistingMediaItem));
				} else if (finalMediaItems.length > 0) {
					setMediaItems(finalMediaItems);
				}
			}

			setSubmissionNotice(
				mode === "edit"
					? `Vehicle ${persistedId} updated.`
					: sourceSellRequestId
						? `Vehicle ${persistedId} saved and linked to Sell Request ${sourceSellRequestId}.`
						: `Vehicle ${persistedId} saved.`,
			);
			if (onSaved) {
				onSaved(savedRecord);
			}
		} catch (err: unknown) {
			setSubmissionNotice(
				err instanceof Error
					? err.message
					: "Unable to save vehicle record. Please try again.",
			);
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} noValidate className={shared.formStack}>
			{submissionNotice && (
				<div role="status" className={shared.noticeBannerSurface}>
					<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>{submissionNotice}</p>
				</div>
			)}

			<Card>
				<CardHeader
					title="Basic Information"
					description="Core vehicle identity and registration years."
				/>
				<CardContent>
					<div className={shared.formGrid3}>
						<Input
							label="Vehicle make"
							required
							placeholder="e.g. Tata"
							value={values.make}
							onChange={handleFieldChange("make")}
							error={errors.make}
						/>
						<Input
							label="Model"
							required
							placeholder="e.g. Nexon"
							value={values.model}
							onChange={handleFieldChange("model")}
							error={errors.model}
						/>
						<Input
							label="Variant"
							required
							placeholder="e.g. XZ+ (O)"
							value={values.variant}
							onChange={handleFieldChange("variant")}
							error={errors.variant}
						/>
						<Input
							label="Manufacturing year"
							type="number"
							inputMode="numeric"
							required
							min={1980}
							max={CURRENT_YEAR + 1}
							placeholder="e.g. 2023"
							value={values.manufacturingYear}
							onChange={handleFieldChange("manufacturingYear")}
							error={errors.manufacturingYear}
						/>
						<Input
							label="Registration year"
							type="number"
							inputMode="numeric"
							required
							min={1980}
							max={CURRENT_YEAR + 1}
							placeholder="e.g. 2023"
							value={values.registrationYear}
							onChange={handleFieldChange("registrationYear")}
							error={errors.registrationYear}
						/>
						<Input
							label="Vehicle ID"
							mono
							required
							pattern="^VIP-[A-Z0-9]{2,6}-[A-Z0-9]{2,5}-\d{2,}$"
							placeholder="VIP-NEX-WHT-01"
							hint="Format: VIP-[MODEL]-[COLOUR]-[NUMBER]. Permanent sequence enforcement requires backend database support."
							value={values.vehicleId}
							onChange={handleFieldChange("vehicleId")}
							error={errors.vehicleId}
							disabled={mode === "edit"}
						/>
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader
					title="Vehicle Specifications"
					description="Powertrain, mileage, ownership history, and registration details."
				/>
				<CardContent>
					<div className={shared.formGrid3}>
						<Select
							label="Fuel type"
							required
							options={fuelOptions}
							value={values.fuelType}
							onChange={handleFieldChange("fuelType")}
							error={errors.fuelType}
						/>
						<Select
							label="Transmission"
							required
							options={transmissionOptions}
							value={values.transmission}
							onChange={handleFieldChange("transmission")}
							error={errors.transmission}
						/>
						<Select
							label="Body type (optional)"
							options={bodyTypeOptions}
							value={values.bodyType ?? ""}
							onChange={handleFieldChange("bodyType")}
							error={errors.bodyType}
						/>
						<Input
							label="Kilometres driven"
							type="number"
							inputMode="numeric"
							required
							min={0}
							placeholder="e.g. 24500"
							value={values.kilometresDriven}
							onChange={handleFieldChange("kilometresDriven")}
							error={errors.kilometresDriven}
						/>
						<Input
							label="Number of owners"
							type="number"
							inputMode="numeric"
							required
							min={1}
							max={15}
							value={values.ownersCount}
							onChange={handleFieldChange("ownersCount")}
							error={errors.ownersCount}
						/>
						<Input
							label="Colour"
							required
							placeholder="e.g. White"
							value={values.colour}
							onChange={handleFieldChange("colour")}
							error={errors.colour}
						/>
						<Input
							label="Registration location"
							required
							placeholder="e.g. Chennai (TN-01)"
							value={values.registrationLocation}
							onChange={handleFieldChange("registrationLocation")}
							error={errors.registrationLocation}
						/>
					</div>
				</CardContent>
			</Card>

			<div className={shared.grid2}>
				<Card>
					<CardHeader
						title="Pricing"
						description="Listed selling price in INR."
					/>
					<CardContent>
						<div className={shared.formGrid2}>
							<Input
								label="Selling price (INR)"
								type="number"
								inputMode="numeric"
								required
								min={1}
								placeholder="e.g. 1150000"
								value={values.sellingPriceInr}
								onChange={handleFieldChange("sellingPriceInr")}
								error={errors.sellingPriceInr}
							/>
							<Input
								label="Original price (INR, optional)"
								type="number"
								inputMode="numeric"
								min={1}
								placeholder="Optional"
								value={values.originalPriceInr}
								onChange={handleFieldChange("originalPriceInr")}
								error={errors.originalPriceInr}
							/>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader
						title="Availability"
						description="Current showroom status for this vehicle."
					/>
					<CardContent>
						<div className={shared.formFieldsStack}>
							<Select
								label="Availability status"
								required
								options={[...AVAILABILITY_OPTIONS]}
								value={values.availability}
								onChange={handleFieldChange("availability")}
								error={errors.availability}
							/>

							<div className={styles.verificationGroup}>
								<div className={styles.verificationHeader}>
									<span className={styles.verificationTitle}>
										Mechanic Verification
									</span>
									<span className={styles.verificationState}>
										{values.isMechanicVerified ? "Verified" : "Not verified"}
									</span>
								</div>
								<label className={styles.verificationRow}>
									<input
										type="checkbox"
										role="switch"
										aria-checked={Boolean(values.isMechanicVerified)}
										checked={Boolean(values.isMechanicVerified)}
										disabled={!canManageMechanicVerification || isSaving}
										onChange={(event) => {
											const checked = event.target.checked;
											setValues((prev) => ({
												...prev,
												isMechanicVerified: checked,
											}));
										}}
										className={styles.verificationSwitch}
									/>
									<span className={styles.verificationLabel}>
										Verified by Mechanics
									</span>
								</label>
								<p className={styles.verificationHint}>
									{canManageMechanicVerification
										? "Controls whether the Mechanic Verified badge appears on the public website."
										: "Only the dealership Manager can change mechanic verification status."}
								</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader
					title="Vehicle Images"
					description="Select local images to preview layout. Persistent image uploads require backend storage."
				/>
				<CardContent>
					<div className={shared.formFieldsStack}>
						<label className={styles.dropzone}>
							<ImagePlus size={24} className={styles.dropzoneIcon} aria-hidden="true" />
							<span className={styles.dropzoneTitle}>
								Select vehicle photos from your device
							</span>
							<span className={styles.dropzoneSub}>
								JPEG, PNG, or WebP up to 5 MB per image. First image is the primary listing photo.
							</span>
							<input
								type="file"
								accept="image/jpeg,image/png,image/webp"
								multiple
								onChange={handleImageSelect}
								className="sr-only"
							/>
						</label>

						{imageError && (
							<p role="alert" className={styles.imageErrorText}>
								{imageError}
							</p>
						)}

						{mediaItems.length > 0 && (
							<ul className={styles.previewGrid}>
								{mediaItems.map((item, index) => {
									const src =
										item.kind === "existing" ? item.url : item.previewUrl;
									return (
										<li key={item.key} className={styles.previewItem}>
											<img
												src={src}
												alt={item.name || `Vehicle photo ${index + 1}`}
												className={styles.previewImg}
											/>
											<div className={styles.previewFooter}>
												<span className={styles.previewName}>
													{index === 0 && <Badge variant="accent">Primary</Badge>}{" "}
													{item.kind === "new" && (
														<Badge variant="neutral">New</Badge>
													)}{" "}
													{item.name || `Photo ${index + 1}`}
												</span>
												<div className={styles.previewControls}>
													{index > 0 && (
														<button
															type="button"
															onClick={() =>
																setMediaItems((prev) =>
																	reorderList(prev, index, 0),
																)
															}
															aria-label={`Set ${item.name || "photo"} as primary`}
															title="Set as primary"
															className={styles.orderBtn}
														>
															<Star size={13} aria-hidden="true" />
														</button>
													)}
													<button
														type="button"
														disabled={index === 0}
														onClick={() =>
															setMediaItems((prev) =>
																reorderList(prev, index, index - 1),
															)
														}
														aria-label={`Move ${item.name || "photo"} left`}
														className={styles.orderBtn}
													>
														<ArrowLeft size={13} aria-hidden="true" />
													</button>
													<button
														type="button"
														disabled={index === mediaItems.length - 1}
														onClick={() =>
															setMediaItems((prev) =>
																reorderList(prev, index, index + 1),
															)
														}
														aria-label={`Move ${item.name || "photo"} right`}
														className={styles.orderBtn}
													>
														<ArrowRight size={13} aria-hidden="true" />
													</button>
													<button
														type="button"
														onClick={() => handleRemoveMedia(item.key)}
														aria-label={`Remove ${item.name || "photo"}`}
														className={styles.removeBtn}
													>
														<Trash2 size={14} aria-hidden="true" />
													</button>
												</div>
											</div>
										</li>
									);
								})}
							</ul>
						)}
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader
					title="Description"
					description="Public listing overview and internal dealership notes."
				/>
				<CardContent>
					<div className={shared.grid2}>
						<Textarea
							label="Vehicle description"
							required
							minLength={10}
							placeholder="Condition, service history, and key features..."
							value={values.description}
							onChange={handleFieldChange("description")}
							error={errors.description}
						/>
						<Textarea
							label="Additional notes (optional)"
							placeholder="Internal inspection or handover notes..."
							value={values.additionalNotes}
							onChange={handleFieldChange("additionalNotes")}
							error={errors.additionalNotes}
						/>
					</div>
				</CardContent>
			</Card>

			<div className={shared.formActions}>
				<Link to="/vehicles" className={shared.secondaryLinkBtn}>
					Cancel
				</Link>
				<Button
					type="submit"
					variant="primary"
					disabled={!canSubmit || isSaving}
				>
					{isSaving
						? "Saving…"
						: mode === "create"
							? "Validate & Save Vehicle"
							: "Validate & Update Vehicle"}
				</Button>
			</div>
		</form>
	);
}
