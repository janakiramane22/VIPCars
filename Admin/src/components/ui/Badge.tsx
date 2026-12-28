import type { ReactNode } from "react";
import type { BadgeVariant } from "../../types/common";
import styles from "./Badge.module.css";

export interface BadgeProps {
	variant?: BadgeVariant;
	mono?: boolean;
	className?: string;
	title?: string;
	children: ReactNode;
}

export function Badge({
	variant = "neutral",
	mono = false,
	className = "",
	title,
	children,
}: BadgeProps) {
	const classes = [
		styles.badge,
		mono ? styles.mono : styles.sans,
		styles[variant] ?? styles.neutral,
		className,
	]
		.filter(Boolean)
		.join(" ");

	return (
		<span className={classes} title={title}>
			{children}
		</span>
	);
}
