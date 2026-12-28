import { type ChangeEvent, type FormEvent, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, Input } from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import { type ContactInfoValues, validateContactInfo } from "../schema";
import { SettingsFormFeedback } from "./SettingsFormFeedback";

const DEFAULT_VALUES: ContactInfoValues = {
	primaryPhone: "91506 14445",
	secondaryPhone: "82480 41321",
	whatsappNumber: "91506 14445",
	supportEmail: "",
	salesEmail: "",
};

interface InitialContactInfoData {
	primaryPhone?: string;
	secondaryPhone?: string;
	secondaryPhones?: string[];
	whatsappNumber?: string;
	supportEmail?: string;
	salesEmail?: string;
	email?: string;
}

function buildBaseline(initialData: InitialContactInfoData | null): ContactInfoValues {
	if (!initialData || typeof initialData !== "object") {
		return DEFAULT_VALUES;
	}
	return {
		primaryPhone: initialData.primaryPhone ?? DEFAULT_VALUES.primaryPhone,
		secondaryPhone:
			initialData.secondaryPhone ??
			initialData.secondaryPhones?.[0] ??
			DEFAULT_VALUES.secondaryPhone,
		whatsappNumber: initialData.whatsappNumber ?? DEFAULT_VALUES.whatsappNumber,
		supportEmail: initialData.supportEmail ?? initialData.email ?? "",
		salesEmail: initialData.salesEmail ?? "",
	};
}

export interface ContactInfoSectionProps {
	initialData?: InitialContactInfoData | null;
	canManage: boolean;
	isBackendConnected: boolean;
	onSaved?: (() => void) | null;
}

export function ContactInfoSection({
	initialData = null,
	canManage,
	isBackendConnected,
	onSaved = null,
}: ContactInfoSectionProps) {
	const initialBaseline = useMemo(
		() => buildBaseline(initialData),
		[initialData],
	);
	const [baseline, setBaseline] = useState<ContactInfoValues>(initialBaseline);
	const [values, setValues] = useState<ContactInfoValues>(initialBaseline);
	const [errors, setErrors] = useState<Partial<Record<keyof ContactInfoValues, string>>>({});
	const [notice, setNotice] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const isDirty = JSON.stringify(values) !== JSON.stringify(baseline);

	const handleChange =
		(field: keyof ContactInfoValues) =>
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextVal = event.target.value;
			setValues((prev) => ({ ...prev, [field]: nextVal }));
			if (errors[field]) {
				setErrors((prev) => ({ ...prev, [field]: undefined }));
			}
		};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = validateContactInfo(values);
		if (!result.valid) {
			setErrors(result.errors);
			setNotice(null);
			return;
		}
		setErrors({});
		if (!isBackendConnected) {
			setNotice(
				"Validation passed. Contact settings were not saved because no backend API is connected.",
			);
			return;
		}

		setIsSubmitting(true);
		setNotice(null);
		try {
			await apiClient.patch("/api/admin/settings/contact-info", values);
			setBaseline(values);
			setNotice("Contact settings saved.");
			if (onSaved) onSaved();
		} catch (err) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to save contact settings. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Contact & Messaging"
				description="Verified dealership telephone and WhatsApp lines. Email inboxes are optional until verified."
			/>
			<CardContent>
				<form
					onSubmit={handleSubmit}
					noValidate
					className={shared.formFieldsStack}
				>
					<div className={shared.formGrid2}>
						<Input
							label="Primary phone"
							type="tel"
							mono
							required
							disabled={!canManage || isSubmitting}
							value={values.primaryPhone}
							onChange={handleChange("primaryPhone")}
							error={errors.primaryPhone}
						/>
						<Input
							label="Secondary phone"
							type="tel"
							mono
							disabled={!canManage || isSubmitting}
							value={values.secondaryPhone}
							onChange={handleChange("secondaryPhone")}
							error={errors.secondaryPhone}
						/>
						<Input
							label="WhatsApp number"
							type="tel"
							mono
							required
							disabled={!canManage || isSubmitting}
							value={values.whatsappNumber}
							onChange={handleChange("whatsappNumber")}
							error={errors.whatsappNumber}
						/>
						<Input
							label="Support email"
							type="email"
							placeholder="Not configured"
							disabled={!canManage || isSubmitting}
							value={values.supportEmail}
							onChange={handleChange("supportEmail")}
							error={errors.supportEmail}
						/>
						<Input
							label="Sales email"
							type="email"
							placeholder="Not configured"
							disabled={!canManage || isSubmitting}
							value={values.salesEmail}
							onChange={handleChange("salesEmail")}
							error={errors.salesEmail}
						/>
					</div>

					<SettingsFormFeedback
						isDirty={isDirty}
						canManage={canManage}
						isSubmitting={isSubmitting}
						notice={notice}
						onReset={() => {
							setValues(baseline);
							setErrors({});
							setNotice(null);
						}}
					/>
				</form>
			</CardContent>
		</Card>
	);
}
