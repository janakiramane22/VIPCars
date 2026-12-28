import type { ReactNode } from "react";
import styles from "./StatePanel.module.css";

export interface StatePanelProps {
	icon?: ReactNode;
	title: string;
	description: string;
	action?: ReactNode;
	tone?: "neutral" | "error";
}

export function StatePanel({
	icon,
	title,
	description,
	action,
	tone = "neutral",
}: StatePanelProps) {
	return (
		<div
			className={`${styles.panel} ${tone === "error" ? styles.panelError : ""}`}
		>
			{icon && (
				<div
					aria-hidden="true"
					className={`${styles.iconBox} ${
						tone === "error" ? styles.iconBoxError : ""
					}`}
				>
					{icon}
				</div>
			)}
			<h2 className={styles.title}>{title}</h2>
			<p className={styles.description}>{description}</p>
			{action && <div className={styles.action}>{action}</div>}
		</div>
	);
}
