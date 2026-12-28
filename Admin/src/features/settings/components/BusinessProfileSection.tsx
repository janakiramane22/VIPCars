import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import {
	Card,
	CardContent,
	CardHeader,
	Input,
	Textarea,
} from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import { resolveAdminAssetUrl } from "../../../utils/assetUrl";
import shared from "../../../styles/AdminFeature.module.css";
import { type BusinessProfileValues, validateBusinessProfile } from "../schema";
import styles from "../Settings.module.css";
import { SettingsFormFeedback } from "./SettingsFormFeedback";

const ALLOWED_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024;

const DEFAULT_VALUES: BusinessProfileValues = {
	dealershipName: "VIP CARS",
	description: "",
	email: "",
	phone: "91506 14445",
	website: "",
	address:
		"468 Ponnaiyan Street, Cross Cut Road, Ram Nagar, Gandhipuram, Coimbatore, Tamil Nadu 641009",
};

interface InitialBusinessProfileData {
	dealershipName?: string;
	description?: string;
	businessDescription?: string;
	email?: string;
	businessEmail?: string;
	phone?: string;
	businessPhone?: string;
	website?: string;
	websiteAddress?: string;
	address?: string;
	businessAddress?: string;
	logoUrl?: string | null;
}

interface LogoPreviewState {
	url: string;
	name: string;
	isRemote: boolean;
	file?: File;
}

function buildBaseline(initialData: InitialBusinessProfileData | null): BusinessProfileValues {
	if (!initialData || typeof initialData !== "object") {
		return DEFAULT_VALUES;
	}
	return {
		dealershipName: initialData.dealershipName ?? DEFAULT_VALUES.dealershipName,
		description: initialData.description ?? initialData.businessDescription ?? "",
		email: initialData.email ?? initialData.businessEmail ?? "",
		phone: initialData.phone ?? initialData.businessPhone ?? DEFAULT_VALUES.phone,
		website: initialData.website ?? initialData.websiteAddress ?? "",
		address:
			initialData.address ?? initialData.businessAddress ?? DEFAULT_VALUES.address,
	};
}

export interface BusinessProfileSectionProps {
	initialData?: InitialBusinessProfileData | null;
	canManage: boolean;
	isBackendConnected: boolean;
	onSaved?: (() => void) | null;
}

export function BusinessProfileSection({
	initialData = null,
	canManage,
	isBackendConnected,
	onSaved = null,
}: BusinessProfileSectionProps) {
	const initialBaseline = useMemo(
		() => buildBaseline(initialData),
		[initialData],
	);
	const [baseline, setBaseline] = useState<BusinessProfileValues>(initialBaseline);
	const [values, setValues] = useState<BusinessProfileValues>(initialBaseline);
	const [errors, setErrors] = useState<Partial<Record<keyof BusinessProfileValues, string>>>({});
	const [logoPreview, setLogoPreview] = useState<LogoPreviewState | null>(() =>
		initialData?.logoUrl
			? {
					url: resolveAdminAssetUrl(initialData.logoUrl),
					name: "Current dealership logo",
					isRemote: true,
				}
			: null,
	);
	const [logoError, setLogoError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	useEffect(() => {
		return () => {
			if (logoPreview && !logoPreview.isRemote) {
				URL.revokeObjectURL(logoPreview.url);
			}
		};
	}, [logoPreview]);

	const isDirty =
		JSON.stringify(values) !== JSON.stringify(baseline) ||
		Boolean(logoPreview?.file) ||
		(Boolean(initialData?.logoUrl) && !logoPreview);

	const handleFieldChange =
		(field: keyof BusinessProfileValues) =>
		(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
			const nextVal = event.target.value;
			setValues((prev) => ({ ...prev, [field]: nextVal }));
			if (errors[field]) {
				setErrors((prev) => ({ ...prev, [field]: undefined }));
			}
		};

	const handleLogoSelect = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (!file) return;
		if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
			setLogoError(
				"Unsupported logo format. Please select a JPEG, PNG, or WebP file.",
			);
			return;
		}
		if (file.size > MAX_LOGO_SIZE_BYTES) {
			setLogoError("Logo file exceeds the 2 MB maximum size.");
			return;
		}
		setLogoError(null);
		if (logoPreview && !logoPreview.isRemote) {
			URL.revokeObjectURL(logoPreview.url);
		}
		setLogoPreview({
			file,
			url: URL.createObjectURL(file),
			name: file.name,
			isRemote: false,
		});
	};

	const handleRemoveLogo = () => {
		if (logoPreview && !logoPreview.isRemote) {
			URL.revokeObjectURL(logoPreview.url);
		}
		setLogoPreview(null);
		setLogoError(null);
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = validateBusinessProfile(values);
		if (!result.valid) {
			setErrors(result.errors);
			setNotice(null);
			return;
		}
		setErrors({});
		if (!isBackendConnected) {
			setNotice(
				"Validation passed. Business profile and logo uploads were not saved because no backend API or file storage is connected.",
			);
			return;
		}

		setIsSubmitting(true);
		setNotice(null);
		try {
			await apiClient.patch("/api/admin/settings/business-profile", {
				...values,
				removeLogo: Boolean(initialData?.logoUrl) && !logoPreview,
			});
			setBaseline(values);

			if (logoPreview?.file) {
				const formData = new FormData();
				formData.append("logo", logoPreview.file);
				try {
					await apiClient.post("/api/admin/settings/logo", formData);
				} catch (uploadErr) {
					const message =
						uploadErr instanceof Error ? uploadErr.message : "Upload error.";
					setNotice(
						`Business profile saved, but logo upload failed: ${message}`,
					);
					if (onSaved) onSaved();
					return;
				}
			}

			setNotice("Business profile saved.");
			if (onSaved) onSaved();
		} catch (err) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to save business profile. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Business Profile"
				description="Verified dealership identity. Unverified fields (email, website, description) are left blank."
			/>
			<CardContent>
				<form
					onSubmit={handleSubmit}
					noValidate
					className={shared.formFieldsStack}
				>
					<div className={shared.detailField}>
						<span className={styles.fieldLabel}>Business logo</span>
						<div className={styles.logoRow}>
							{logoPreview ? (
								<div className={styles.logoPreviewBox}>
									<img
										src={logoPreview.url}
										alt={logoPreview.name}
										className={styles.logoImg}
									/>
									<span className={styles.logoName}>{logoPreview.name}</span>
									<button
										type="button"
										disabled={!canManage || isSubmitting}
										onClick={handleRemoveLogo}
										aria-label="Remove selected logo"
										className={styles.logoRemoveBtn}
									>
										<Trash2 size={16} aria-hidden="true" />
									</button>
								</div>
							) : (
								<label
									className={`${styles.logoSelectLabel} ${
										!canManage || isSubmitting ? styles.logoSelectDisabled : ""
									}`}
								>
									<ImagePlus size={16} aria-hidden="true" />
									<span>Select logo preview</span>
									<input
										type="file"
										accept="image/jpeg,image/png,image/webp"
										disabled={!canManage || isSubmitting}
										onChange={handleLogoSelect}
										className="sr-only"
									/>
								</label>
							)}
							<p className={styles.fieldHint}>
								JPEG, PNG, or WebP up to 2 MB. Persistent logo storage requires backend integration.
							</p>
						</div>
						{logoError && (
							<p role="alert" className={shared.fieldErrorText}>
								{logoError}
							</p>
						)}
					</div>

					<div className={shared.formGrid2}>
						<Input
							label="Dealership name"
							required
							minLength={2}
							disabled={!canManage || isSubmitting}
							value={values.dealershipName}
							onChange={handleFieldChange("dealershipName")}
							error={errors.dealershipName}
						/>
						<Input
							label="Business phone number"
							type="tel"
							mono
							required
							disabled={!canManage || isSubmitting}
							value={values.phone}
							onChange={handleFieldChange("phone")}
							error={errors.phone}
						/>
						<Input
							label="Business email"
							type="email"
							placeholder="Not configured"
							disabled={!canManage || isSubmitting}
							value={values.email}
							onChange={handleFieldChange("email")}
							error={errors.email}
						/>
						<Input
							label="Website address"
							type="url"
							placeholder="Not configured"
							disabled={!canManage || isSubmitting}
							value={values.website}
							onChange={handleFieldChange("website")}
							error={errors.website}
						/>
					</div>

					<Input
						label="Business address"
						required
						minLength={2}
						disabled={!canManage || isSubmitting}
						value={values.address}
						onChange={handleFieldChange("address")}
						error={errors.address}
					/>
					<Textarea
						label="Business description"
						rows={3}
						maxLength={500}
						placeholder="Not configured"
						disabled={!canManage || isSubmitting}
						value={values.description}
						onChange={handleFieldChange("description")}
						error={errors.description}
					/>

					<SettingsFormFeedback
						isDirty={isDirty}
						canManage={canManage}
						isSubmitting={isSubmitting}
						notice={notice}
						onReset={() => {
							setValues(baseline);
							setErrors({});
							setLogoError(null);
							setNotice(null);
							if (logoPreview && !logoPreview.isRemote) {
								URL.revokeObjectURL(logoPreview.url);
							}
							setLogoPreview(
								initialData?.logoUrl
									? {
											url: initialData.logoUrl,
											name: "Current dealership logo",
											isRemote: true,
										}
									: null,
							);
						}}
					/>
				</form>
			</CardContent>
		</Card>
	);
}
