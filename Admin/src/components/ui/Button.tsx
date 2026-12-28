import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	isLoading?: boolean;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
}

export function Button({
	variant = "primary",
	size = "md",
	isLoading = false,
	leftIcon,
	rightIcon,
	disabled,
	className = "",
	children,
	type = "button",
	...props
}: ButtonProps) {
	const isDisabled = disabled || isLoading;
	const classes = [
		styles.button,
		styles[variant] ?? styles.primary,
		styles[size] ?? styles.md,
		className,
	]
		.filter(Boolean)
		.join(" ");

	return (
		<button type={type} disabled={isDisabled} className={classes} {...props}>
			{isLoading ? <span aria-hidden="true" className={styles.spinner} /> : leftIcon}
			<span>{children}</span>
			{!isLoading && rightIcon}
		</button>
	);
}
