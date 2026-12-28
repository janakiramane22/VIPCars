import { type ChangeEvent, type FormEvent, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, Input } from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import { type ShowroomInfoValues, validateShowroom } from "../schema";
import { SettingsFormFeedback } from "./SettingsFormFeedback";

const DEFAULT_VALUES: ShowroomInfoValues = {
	showroomName: "VIP CARS Coimbatore",
	addressLine: "468 Ponnaiyan Street, Cross Cut Road, Ram Nagar",
	area: "Gandhipuram",
	city: "Coimbatore",
	state: "Tamil Nadu",
	postalCode: "641009",
	mapUrl: "",
};

interface InitialShowroomData {
	showroomName?: string;
	addressLine?: string;
	area?: string;
	city?: string;
	state?: string;
	postalCode?: string;
	pinCode?: string;
	mapUrl?: string;
	googleMapsUrl?: string;
}

function buildBaseline(initialData: InitialShowroomData | null): ShowroomInfoValues {
	if (!initialData || typeof initialData !== "object") {
		return DEFAULT_VALUES;
	}
	return {
		showroomName: initialData.showroomName ?? DEFAULT_VALUES.showroomName,
		addressLine: initialData.addressLine ?? DEFAULT_VALUES.addressLine,
		area: initialData.area ?? DEFAULT_VALUES.area,
		city: initialData.city ?? DEFAULT_VALUES.city,
		state: initialData.state ?? DEFAULT_VALUES.state,
		postalCode:
			initialData.postalCode ?? initialData.pinCode ?? DEFAULT_VALUES.postalCode,
		mapUrl: initialData.mapUrl ?? initialData.googleMapsUrl ?? "",
	};
}

export interface ShowroomInfoSectionProps {
	initialData?: InitialShowroomData | null;
	canManage: boolean;
	isBackendConnected: boolean;
	onSaved?: (() => void) | null;
}

export function ShowroomInfoSection({
	initialData = null,
	canManage,
	isBackendConnected,
	onSaved = null,
}: ShowroomInfoSectionProps) {
	const initialBaseline = useMemo(
		() => buildBaseline(initialData),
		[initialData],
	);
	const [baseline, setBaseline] = useState<ShowroomInfoValues>(initialBaseline);
	const [values, setValues] = useState<ShowroomInfoValues>(initialBaseline);
	const [errors, setErrors] = useState<Partial<Record<keyof ShowroomInfoValues, string>>>({});
	const [notice, setNotice] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const isDirty = JSON.stringify(values) !== JSON.stringify(baseline);

	const handleChange =
		(field: keyof ShowroomInfoValues) =>
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextVal = event.target.value;
			setValues((prev) => ({ ...prev, [field]: nextVal }));
			if (errors[field]) {
				setErrors((prev) => ({ ...prev, [field]: undefined }));
			}
		};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const result = validateShowroom(values);
		if (!result.valid) {
			setErrors(result.errors);
			setNotice(null);
			return;
		}
		setErrors({});
		if (!isBackendConnected) {
			setNotice(
				"Validation passed. Showroom information was not saved because no backend API is connected.",
			);
			return;
		}

		setIsSubmitting(true);
		setNotice(null);
		try {
			await apiClient.patch("/api/admin/settings/showroom-info", values);
			setBaseline(values);
			setNotice("Showroom information saved.");
			if (onSaved) onSaved();
		} catch (err) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to save showroom information. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Showroom Location"
				description="Verified Coimbatore showroom street address and regional fields."
			/>
			<CardContent>
				<form
					onSubmit={handleSubmit}
					noValidate
					className={shared.formFieldsStack}
				>
					<div className={shared.formGrid2}>
						<Input
							label="Showroom name"
							required
							minLength={2}
							disabled={!canManage || isSubmitting}
							value={values.showroomName}
							onChange={handleChange("showroomName")}
							error={errors.showroomName}
						/>
						<Input
							label="Area / locality"
							disabled={!canManage || isSubmitting}
							value={values.area}
							onChange={handleChange("area")}
							error={errors.area}
						/>
					</div>

					<Input
						label="Street address"
						required
						minLength={2}
						disabled={!canManage || isSubmitting}
						value={values.addressLine}
						onChange={handleChange("addressLine")}
						error={errors.addressLine}
					/>

					<div className={shared.formGrid3}>
						<Input
							label="City"
							required
							disabled={!canManage || isSubmitting}
							value={values.city}
							onChange={handleChange("city")}
							error={errors.city}
						/>
						<Input
							label="State"
							required
							disabled={!canManage || isSubmitting}
							value={values.state}
							onChange={handleChange("state")}
							error={errors.state}
						/>
						<Input
							label="Postal code"
							mono
							required
							disabled={!canManage || isSubmitting}
							value={values.postalCode}
							onChange={handleChange("postalCode")}
							error={errors.postalCode}
						/>
					</div>

					<Input
						label="Google Maps URL"
						type="url"
						placeholder="Not configured"
						disabled={!canManage || isSubmitting}
						value={values.mapUrl}
						onChange={handleChange("mapUrl")}
						error={errors.mapUrl}
					/>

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
