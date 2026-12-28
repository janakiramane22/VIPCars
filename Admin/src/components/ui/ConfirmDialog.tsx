import { useEffect, useId, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "./Button";
import styles from "./ConfirmDialog.module.css";

export interface ConfirmDialogProps {
	open: boolean;
	title: string;
	description: string;
	confirmLabel?: string;
	cancelLabel?: string;
	tone?: "danger" | "primary";
	children?: ReactNode;
	onConfirm: () => void;
	onCancel: () => void;
}

export function ConfirmDialog({
	open,
	title,
	description,
	confirmLabel = "Confirm",
	cancelLabel = "Cancel",
	tone = "danger",
	children = null,
	onConfirm,
	onCancel,
}: ConfirmDialogProps) {
	const titleId = useId();
	const descriptionId = useId();

	useEffect(() => {
		if (!open) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				onCancel();
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [open, onCancel]);

	if (!open) return null;

	return (
		<div className={styles.overlay}>
			<div aria-hidden="true" onClick={onCancel} className={styles.backdrop} />
			<div
				role="alertdialog"
				aria-modal="true"
				aria-labelledby={titleId}
				aria-describedby={descriptionId}
				className={styles.dialog}
			>
				<div className={styles.body}>
					<span
						aria-hidden="true"
						className={`${styles.iconBox} ${
							tone === "danger" ? styles.iconDanger : styles.iconPrimary
						}`}
					>
						<AlertTriangle size={20} />
					</span>
					<div className={styles.text}>
						<h2 id={titleId} className={styles.title}>
							{title}
						</h2>
						<p id={descriptionId} className={styles.description}>
							{description}
						</p>
						{children}
					</div>
				</div>

				<div className={styles.actions}>
					<Button type="button" variant="secondary" size="sm" onClick={onCancel}>
						{cancelLabel}
					</Button>
					<Button
						type="button"
						variant={tone === "danger" ? "danger" : "primary"}
						size="sm"
						onClick={onConfirm}
					>
						{confirmLabel}
					</Button>
				</div>
			</div>
		</div>
	);
}
