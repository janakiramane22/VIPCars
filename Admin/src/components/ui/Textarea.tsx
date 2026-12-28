import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import styles from "./Field.module.css";

export interface TextareaProps
	extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	label?: string;
	hint?: string;
	error?: string | null;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
	function Textarea(
		{ label, hint, error, id, rows = 4, className = "", ...props },
		ref,
	) {
		const generatedId = useId();
		const textareaId = id ?? generatedId;
		const hintId = hint ? `${textareaId}-hint` : undefined;
		const errorId = error ? `${textareaId}-error` : undefined;
		const describedBy =
			[errorId, hintId].filter(Boolean).join(" ") || undefined;

		const controlClasses = [
			styles.control,
			styles.textarea,
			error ? styles.controlError : "",
			className,
		]
			.filter(Boolean)
			.join(" ");

		return (
			<div className={styles.field}>
				{label && (
					<label htmlFor={textareaId} className={styles.label}>
						{label}
					</label>
				)}
				<textarea
					ref={ref}
					id={textareaId}
					rows={rows}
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
	},
);
