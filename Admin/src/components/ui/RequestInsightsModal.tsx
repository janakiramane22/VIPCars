import { useEffect } from "react";
import { Link } from "react-router";
import { X } from "lucide-react";
import type { BadgeVariant } from "../../types/common";
import { Badge } from "./Badge";
import styles from "./RequestInsightsModal.module.css";

export interface RequestInsightItem {
	id: string;
	status?: string;
	statusVariant?: BadgeVariant;
	isArchived?: boolean;
	primaryText: string;
	secondaryText?: string;
	to?: string;
}

export interface RequestInsightsModalProps {
	open: boolean;
	title: string;
	subtitle?: string;
	items?: RequestInsightItem[];
	emptyText?: string;
	onClose: () => void;
}

export function RequestInsightsModal({
	open,
	title,
	subtitle,
	items = [],
	emptyText = "No related records found.",
	onClose,
}: RequestInsightsModalProps) {
	useEffect(() => {
		if (!open) return undefined;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				onClose();
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [open, onClose]);

	if (!open) return null;

	return (
		<div
			className={styles.backdrop}
			role="dialog"
			aria-modal="true"
			aria-label={title}
			onClick={onClose}
		>
			<div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
				<div className={styles.header}>
					<div>
						<h3 className={styles.title}>{title}</h3>
						{subtitle && <p className={styles.subtitle}>{subtitle}</p>}
					</div>
					<button
						type="button"
						className={styles.closeBtn}
						aria-label="Close history panel"
						onClick={onClose}
					>
						<X size={16} aria-hidden="true" />
					</button>
				</div>

				<div className={styles.body}>
					{items.length === 0 ? (
						<p className={styles.empty}>{emptyText}</p>
					) : (
						<ul className={styles.list}>
							{items.map((item) => (
								<li key={item.id} className={styles.item}>
									<div className={styles.itemMain}>
										<div className={styles.itemTop}>
											<span className={styles.itemId}>{item.id}</span>
											{item.status && (
												<Badge variant={item.statusVariant || "neutral"}>
													{item.status}
												</Badge>
											)}
											{item.isArchived && (
												<Badge variant="neutral">Archived</Badge>
											)}
										</div>
										<div className={styles.itemPrimary}>{item.primaryText}</div>
										{item.secondaryText && (
											<div className={styles.itemSecondary}>{item.secondaryText}</div>
										)}
									</div>
									{item.to && !item.isArchived && (
										<Link
											to={item.to}
											className={styles.openLink}
											onClick={onClose}
										>
											View
										</Link>
									)}
								</li>
							))}
						</ul>
					)}
				</div>
			</div>
		</div>
	);
}
