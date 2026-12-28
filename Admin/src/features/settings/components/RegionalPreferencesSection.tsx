import { useState, type FormEvent } from "react";
import { Card, CardContent, CardHeader, Select } from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import { SettingsFormFeedback } from "./SettingsFormFeedback";

export interface RegionalPreferencesSectionProps {
	initialData?: Record<string, unknown> | null;
	canManage: boolean;
	isBackendConnected: boolean;
	onSaved?: (() => void) | null;
}

export function RegionalPreferencesSection({
	initialData: _initialData = null,
	canManage,
	isBackendConnected,
	onSaved = null,
}: RegionalPreferencesSectionProps) {
	const savedLanguage = "en";

	const [baselineLang, setBaselineLang] = useState(savedLanguage);
	const [draftLang, setDraftLang] = useState(savedLanguage);
	const [notice, setNotice] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const isDirty = draftLang !== baselineLang;

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!isBackendConnected) {
			setBaselineLang(draftLang);
			setNotice(
				"Regional preferences updated in memory for this session only. Persistent user preferences require backend storage.",
			);
			return;
		}

		setIsSubmitting(true);
		setNotice(null);
		try {
			await apiClient.patch("/api/admin/settings/regional-preferences", {
				language: draftLang,
			});
			setBaselineLang(draftLang);
			setNotice("Regional preferences saved.");
			if (onSaved) onSaved();
		} catch (err: unknown) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to save regional preferences. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Language & Regional Preferences"
				description="Admin interface language and Indian regional formatting."
			/>
			<CardContent>
				<form onSubmit={handleSubmit} className={shared.formFieldsStack}>
					<div className={shared.formGrid2}>
						<Select
							label="Interface language"
							value={draftLang}
							disabled={!canManage || isSubmitting}
							options={[{ label: "English (en)", value: "en" }]}
							onChange={(e) => setDraftLang(e.target.value)}
						/>
						<Select
							label="Currency"
							value="INR"
							disabled
							hint="Fixed dealership currency."
							options={[{ label: "Indian Rupee — INR (₹)", value: "INR" }]}
						/>
						<Select
							label="Timezone"
							value="Asia/Kolkata"
							disabled
							hint="IST (UTC+05:30)"
							options={[{ label: "Asia/Kolkata", value: "Asia/Kolkata" }]}
						/>
						<Select
							label="Date format"
							value="DD/MM/YYYY"
							disabled
							hint="Indian standard format."
							options={[{ label: "DD/MM/YYYY", value: "DD/MM/YYYY" }]}
						/>
					</div>

					<SettingsFormFeedback
						isDirty={isDirty}
						canManage={canManage}
						isSubmitting={isSubmitting}
						notice={notice}
						onReset={() => {
							setDraftLang(baselineLang);
							setNotice(null);
						}}
						saveLabel="Apply Preference"
					/>
				</form>
			</CardContent>
		</Card>
	);
}
