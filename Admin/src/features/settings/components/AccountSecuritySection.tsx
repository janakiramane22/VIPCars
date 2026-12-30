import { type ChangeEvent, type FormEvent, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../../../app/auth/useAuth";
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	Input,
} from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import { type PasswordChangeValues, validatePasswordChange } from "../schema";
import styles from "../Settings.module.css";

const INITIAL_PASSWORD_VALUES: PasswordChangeValues = {
	currentPassword: "",
	newPassword: "",
	confirmPassword: "",
};

export function AccountSecuritySection() {
	const { user, status, isBackendConnected, isPreviewMode = false, logout } = useAuth();
	const [values, setValues] = useState<PasswordChangeValues>(INITIAL_PASSWORD_VALUES);
	const [errors, setErrors] = useState<Partial<Record<keyof PasswordChangeValues, string>>>({});
	const [notice, setNotice] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleChange =
		(field: keyof PasswordChangeValues) =>
		(event: ChangeEvent<HTMLInputElement>) => {
			const nextVal = event.target.value;
			setValues((prev) => ({ ...prev, [field]: nextVal }));
			if (errors[field]) {
				setErrors((prev) => ({ ...prev, [field]: undefined }));
			}
		};

	const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (isPreviewMode) {
			setNotice("Local UI Preview is read-only. Password changes are disabled in preview mode.");
			return;
		}
		const result = validatePasswordChange(values);
		if (!result.valid) {
			setErrors(result.errors);
			setNotice(null);
			return;
		}
		setErrors({});
		if (!isBackendConnected) {
			setNotice(
				"Password rules validated. Password update requires a connected authentication service.",
			);
			return;
		}

		setIsSubmitting(true);
		setNotice(null);
		try {
			await apiClient.post("/auth/change-password", {
				currentPassword: values.currentPassword,
				newPassword: values.newPassword,
			});
			setValues(INITIAL_PASSWORD_VALUES);
			setNotice("Password updated successfully.");
		} catch (err) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to update password. Please verify your current password.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className={styles.securityStack}>
			<Card>
				<CardHeader
					title="Authenticated Session"
					description="Current signed-in administrator profile and session state."
				/>
				<CardContent>
					<div className={shared.detailGrid}>
						<div className={shared.detailField}>
							<span className={shared.detailLabel}>Name</span>
							<span className={shared.detailValue}>{user?.name || "—"}</span>
						</div>
						<div className={shared.detailField}>
							<span className={shared.detailLabel}>Email</span>
							<span className={`${shared.detailValue} ${shared.monoValue}`}>
								{user?.email || "—"}
							</span>
						</div>
						<div className={shared.detailField}>
							<span className={shared.detailLabel}>Role</span>
							<span className={shared.detailValue}>
								{user?.role ? (
									<Badge variant="primary">{user.role}</Badge>
								) : (
									"—"
								)}
							</span>
						</div>
						<div className={shared.detailField}>
							<span className={shared.detailLabel}>Account Status</span>
							<span className={shared.detailValue}>
								{user ? (
									<Badge variant={user.isActive !== false ? "success" : "error"}>
										{user.isActive !== false ? "Active" : "Inactive"}
									</Badge>
								) : (
									<Badge variant="neutral">{status}</Badge>
								)}
							</span>
						</div>
					</div>

					<div className={styles.sessionActionsRow}>
						<Button
							type="button"
							variant="secondary"
							disabled={!isBackendConnected}
							onClick={logout}
						>
							Sign Out of Current Session
						</Button>
						{!isBackendConnected && (
							<span className={styles.sysNote}>
								Connect the backend authentication service to sign out active
								sessions.
							</span>
						)}
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardHeader
					title="Change Password"
					description="Requires your current password and a strong new password (8+ chars, mixed case, number)."
				/>
				<CardContent>
					<form
						onSubmit={handlePasswordSubmit}
						noValidate
						className={shared.formFieldsStack}
					>
						{isPreviewMode && (
							<p role="note" className={styles.sysNote}>
								Local UI Preview is read-only. Password changes are disabled in preview mode.
							</p>
						)}
						<div className={styles.passwordFields}>
							<Input
								label="Current password"
								type="password"
								autoComplete="current-password"
								required
								disabled={isPreviewMode || isSubmitting}
								value={values.currentPassword}
								onChange={handleChange("currentPassword")}
								error={errors.currentPassword}
							/>
							<Input
								label="New password"
								type="password"
								autoComplete="new-password"
								required
								minLength={8}
								disabled={isPreviewMode || isSubmitting}
								value={values.newPassword}
								onChange={handleChange("newPassword")}
								error={errors.newPassword}
							/>
							<Input
								label="Confirm new password"
								type="password"
								autoComplete="new-password"
								required
								disabled={isPreviewMode || isSubmitting}
								value={values.confirmPassword}
								onChange={handleChange("confirmPassword")}
								error={errors.confirmPassword}
							/>
						</div>

						<div className={styles.feedbackBar}>
							<div className={styles.feedbackActions}>
								<Button type="submit" variant="primary" disabled={isPreviewMode || isSubmitting}>
									<ShieldCheck size={16} aria-hidden="true" />
									{isSubmitting ? "Updating…" : "Update Password"}
								</Button>
							</div>
							{notice && (
								<p role="status" className={styles.feedbackNotice}>
									{notice}
								</p>
							)}
						</div>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
