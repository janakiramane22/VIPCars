import type { ReactNode } from "react";
import styles from "./Card.module.css";

export interface CardProps {
	children: ReactNode;
	className?: string;
}

export function Card({ children, className = "" }: CardProps) {
	return (
		<section className={[styles.card, className].filter(Boolean).join(" ")}>
			{children}
		</section>
	);
}

export interface CardHeaderProps {
	title: ReactNode;
	description?: ReactNode;
	action?: ReactNode;
}

export function CardHeader({ title, description, action }: CardHeaderProps) {
	return (
		<div className={styles.header}>
			<div className={styles.headerText}>
				<h2 className={styles.title}>{title}</h2>
				{description && <p className={styles.description}>{description}</p>}
			</div>
			{action && <div className={styles.action}>{action}</div>}
		</div>
	);
}

export interface CardContentProps {
	children: ReactNode;
	className?: string;
}

export function CardContent({ children, className = "" }: CardContentProps) {
	return (
		<div className={[styles.content, className].filter(Boolean).join(" ")}>
			{children}
		</div>
	);
}
