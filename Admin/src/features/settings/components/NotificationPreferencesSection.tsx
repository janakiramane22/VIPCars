import { useMemo, useState, type FormEvent } from "react";
import { Badge, Card, CardContent, CardHeader } from "../../../components/ui";
import { apiClient } from "../../../services/apiClient";
import shared from "../../../styles/AdminFeature.module.css";
import styles from "../Settings.module.css";
import {
	INITIAL_NOTIFICATION_RULES,
	type NotificationRuleConfig,
} from "../types";
import { SettingsFormFeedback } from "./SettingsFormFeedback";

function buildBaseline(initialData: unknown): NotificationRuleConfig[] {
	const rawList = Array.isArray(initialData)
		? (initialData as Array<Partial<NotificationRuleConfig>>)
		: Array.isArray((initialData as { rules?: unknown } | null)?.rules)
			? ((initialData as { rules: Array<Partial<NotificationRuleConfig>> }).rules)
			: [];

	if (rawList.length === 0) {
		return INITIAL_NOTIFICATION_RULES;
	}
	return INITIAL_NOTIFICATION_RULES.map((defaultRule) => {
		const match = rawList.find((item) => item.eventKey === defaultRule.eventKey);
		return match
			? {
					...defaultRule,
					inApp: Boolean(match.inApp),
					email: Boolean(match.email),
					whatsapp: Boolean(match.whatsapp),
				}
			: defaultRule;
	});
}

export interface NotificationPreferencesSectionProps {
	initialData?: unknown;
	canManage: boolean;
	isBackendConnected: boolean;
	onSaved?: (() => void) | null;
}

export function NotificationPreferencesSection({
	initialData = null,
	canManage,
	isBackendConnected,
	onSaved = null,
}: NotificationPreferencesSectionProps) {
	const initialBaseline = useMemo(
		() => buildBaseline(initialData),
		[initialData],
	);
	const [baseline, setBaseline] = useState<NotificationRuleConfig[]>(initialBaseline);
	const [rules, setRules] = useState<NotificationRuleConfig[]>(initialBaseline);
	const [notice, setNotice] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const isDirty = JSON.stringify(rules) !== JSON.stringify(baseline);

	const toggleChannel = (
		eventKey: string,
		channel: "inApp" | "email" | "whatsapp",
	) => {
		setRules((prev) =>
			prev.map((rule) =>
				rule.eventKey === eventKey
					? { ...rule, [channel]: !rule[channel] }
					: rule,
			),
		);
	};

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!isBackendConnected) {
			setNotice(
				"Configuration validated. Notification delivery (Email/WhatsApp/In-app) is not active until backend notification services are connected.",
			);
			return;
		}

		setIsSubmitting(true);
		setNotice(null);
		try {
			await apiClient.patch("/api/admin/settings/notifications", { rules });
			setBaseline(rules);
			setNotice("Notification preferences saved.");
			if (onSaved) onSaved();
		} catch (err: unknown) {
			setNotice(
				err instanceof Error
					? err.message
					: "Unable to save notification preferences. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Card>
			<CardHeader
				title="Notification Preferences"
				description="Configure alert channels. Email and WhatsApp delivery integrations are currently unavailable."
				action={<Badge variant="neutral">Delivery: Not Connected</Badge>}
			/>
			<CardContent>
				<form onSubmit={handleSubmit} className={shared.formFieldsStack}>
					<div className={styles.notifTableBox}>
						<table className={`${shared.table} ${shared.tableMin600}`}>
							<thead>
								<tr className={shared.tableHeadRow}>
									<th scope="col" className={shared.th}>Event</th>
									<th scope="col" className={styles.notifCenter}>In-app</th>
									<th scope="col" className={styles.notifCenter}>
										Email (Unavailable)
									</th>
									<th scope="col" className={styles.notifCenter}>
										WhatsApp (Unavailable)
									</th>
								</tr>
							</thead>
							<tbody>
								{rules.map((rule) => (
									<tr key={rule.eventKey} className={shared.tableRow}>
										<td className={`${shared.td} ${shared.tdPrimary}`}>
											{rule.label}
										</td>
										<td className={styles.notifCenter}>
											<input
												type="checkbox"
												aria-label={`${rule.label} In-app`}
												checked={rule.inApp}
												disabled={!canManage || isSubmitting}
												onChange={() => toggleChannel(rule.eventKey, "inApp")}
												className={styles.checkbox}
											/>
										</td>
										<td className={styles.notifCenter}>
											<input
												type="checkbox"
												aria-label={`${rule.label} Email`}
												checked={rule.email}
												disabled={!canManage || isSubmitting}
												onChange={() => toggleChannel(rule.eventKey, "email")}
												className={styles.checkbox}
											/>
										</td>
										<td className={styles.notifCenter}>
											<input
												type="checkbox"
												aria-label={`${rule.label} WhatsApp`}
												checked={rule.whatsapp}
												disabled={!canManage || isSubmitting}
												onChange={() =>
													toggleChannel(rule.eventKey, "whatsapp")
												}
												className={styles.checkbox}
											/>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>

					<SettingsFormFeedback
						isDirty={isDirty}
						canManage={canManage}
						isSubmitting={isSubmitting}
						notice={notice}
						onReset={() => {
							setRules(baseline);
							setNotice(null);
						}}
					/>
				</form>
			</CardContent>
		</Card>
	);
}
