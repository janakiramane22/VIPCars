import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import styles from "./OverviewStatCard.module.css";

export interface OverviewStatCardProps {
	label: string;
	value: number | null | undefined;
	icon: LucideIcon;
	isLoading?: boolean;
	error?: Error | null;
	unavailableReason?: string;
	liveSubText?: string;
	statusTone?: "warning" | "success" | "neutral" | null;
	to?: string | null;
}

export function OverviewStatCard({
	label,
	value,
	icon: Icon,
	isLoading = false,
	error = null,
	unavailableReason = "Awaiting backend data",
	liveSubText = "Live count",
	statusTone = null,
	to = null,
}: OverviewStatCardProps) {
	const hasValue = typeof value === "number" && Number.isFinite(value);

	let subText = unavailableReason;
	if (isLoading) {
		subText = "Loading…";
	} else if (error) {
		subText = "Unavailable (request error)";
	} else if (hasValue) {
		subText = liveSubText;
	}

	const showIndicator = Boolean(statusTone && hasValue && (value as number) > 0);
	const dotClass =
		statusTone === "warning"
			? styles.dotWarning
			: statusTone === "success"
				? styles.dotSuccess
				: styles.dotNeutral;

	const content = (
		<>
			<div className={styles.top}>
				<span className={styles.label}>
					{showIndicator && (
						<span aria-hidden="true" className={`${styles.dot} ${dotClass}`} />
					)}
					{label}
				</span>
				<span aria-hidden="true" className={styles.iconBox}>
					<Icon size={16} />
				</span>
			</div>

			<div className={styles.bottom}>
				<p className={hasValue ? styles.value : styles.valueMuted}>
					{hasValue ? (value as number).toLocaleString() : "—"}
				</p>
				<p className={styles.sub}>{subText}</p>
			</div>
		</>
	);

	if (to) {
		return (
			<Link to={to} className={`${styles.card} ${styles.cardLink}`}>
				{content}
			</Link>
		);
	}

	return <article className={styles.card}>{content}</article>;
}
