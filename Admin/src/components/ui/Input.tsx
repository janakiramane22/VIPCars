import { forwardRef, useId, type InputHTMLAttributes } from "react";
import styles from "./Field.module.css";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	label?: string;
	hint?: string;
	error?: string | null;
	mono?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
	{ label, hint, error, mono = false, id, className = "", ...props },
	ref,
) {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const hintId = hint ? `${inputId}-hint` : undefined;
	const errorId = error ? `${inputId}-error` : undefined;
	const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

	const controlClasses = [
		styles.control,
		error ? styles.controlError : "",
		mono ? styles.mono : styles.sans,
		className,
	]
		.filter(Boolean)
		.join(" ");

	return (
		<div className={styles.field}>
			{label && (
				<label htmlFor={inputId} className={styles.label}>
					{label}
				</label>
			)}
			<input
				ref={ref}
				id={inputId}
				aria-invalid={Boolean(error) || undefined}
				aria-describedby={describedBy}
				className={controlClasses}
				{...props}
			/>
			{error && (
				<p id={errorId} role="alert" className={styles.errorText}>
					{error}
				</p>
			)}
			{hint && !error && (
				<p id={hintId} className={styles.hintText}>
					{hint}
				</p>
			)}
		</div>
	);
});
