import { Info } from "lucide-react";
import { Badge, Button } from "../../../components/ui";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Settings.module.css";

export interface SettingsFormFeedbackProps {
	isDirty: boolean;
	canManage: boolean;
	isSubmitting?: boolean;
	notice: string | null;
	onReset: () => void;
	saveLabel?: string;
}

export function SettingsFormFeedback({
	isDirty,
	canManage,
	isSubmitting = false,
	notice,
	onReset,
	saveLabel = "Validate & Save",
}: SettingsFormFeedbackProps) {
	return (
		<div className={styles.feedbackWrap}>
			{notice && (
				<div role="status" className={shared.noticeBanner}>
					<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>{notice}</p>
				</div>
			)}

			<div className={styles.feedbackBar}>
				<div>{isDirty && <Badge variant="accent">Unsaved changes</Badge>}</div>
				<div className={styles.feedbackActions}>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						disabled={!isDirty || !canManage || isSubmitting}
						onClick={onReset}
					>
						Cancel
					</Button>
					<Button
						type="submit"
						variant="primary"
						size="sm"
						isLoading={isSubmitting}
						disabled={!canManage || isSubmitting}
					>
						{isSubmitting ? "Saving…" : saveLabel}
					</Button>
				</div>
			</div>
		</div>
	);
}
