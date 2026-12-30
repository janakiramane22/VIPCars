import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Card } from "./Card";
import styles from "./CollapsibleSection.module.css";

export interface CollapsibleSectionProps {
	title: string;
	description?: string;
	headerContent?: ReactNode;
	defaultExpanded?: boolean;
	className?: string;
	contentClassName?: string;
	children: ReactNode;
}

export function CollapsibleSection({
	title,
	description,
	headerContent = null,
	defaultExpanded = true,
	className = "",
	contentClassName = "",
	children,
}: CollapsibleSectionProps) {
	const [expanded, setExpanded] = useState(defaultExpanded);
	const panelId = useId();
	const headingId = useId();
	const triggerRef = useRef<HTMLButtonElement | null>(null);
	const panelRef = useRef<HTMLDivElement | null>(null);

	const handleToggle = () => {
		setExpanded((prev) => {
			const next = !prev;
			if (!next && panelRef.current?.contains(document.activeElement)) {
				triggerRef.current?.focus();
			}
			return next;
		});
	};

	return (
		<Card className={className}>
			<div
				className={`${styles.headerRow} ${
					expanded ? styles.headerRowExpanded : ""
				}`}
			>
				<button
					ref={triggerRef}
					type="button"
					className={styles.triggerBtn}
					aria-expanded={expanded}
					aria-controls={panelId}
					onClick={handleToggle}
				>
					<span className={styles.chevron} aria-hidden="true">
						{expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
					</span>
					<span className={styles.headingText}>
						<span id={headingId} className={styles.title}>
							{title}
						</span>
						{description && (
							<span className={styles.description}>{description}</span>
						)}
					</span>
				</button>

				{headerContent && (
					<div className={styles.headerContent}>{headerContent}</div>
				)}
			</div>

			<div
				ref={panelRef}
				id={panelId}
				role="region"
				aria-labelledby={headingId}
				hidden={!expanded}
				className={`${styles.panel} ${contentClassName}`.trim()}
			>
				{children}
			</div>
		</Card>
	);
}
