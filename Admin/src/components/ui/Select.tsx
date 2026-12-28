import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import type { SelectOption } from "../../types/common";
import styles from "./Field.module.css";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
	label?: string;
	options: Array<SelectOption<string | number>>;
	hint?: string;
	error?: string | null;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
	{ label, options, hint, error, id, className = "", ...props },
	ref,
) {
	const generatedId = useId();
	const selectId = id ?? generatedId;
	const hintId = hint ? `${selectId}-hint` : undefined;
	const errorId = error ? `${selectId}-error` : undefined;
	const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

	const controlClasses = [
		styles.control,
		error ? styles.controlError : "",
		className,
	]
		.filter(Boolean)
		.join(" ");

	return (
		<div className={styles.field}>
			{label && (
				<label htmlFor={selectId} className={styles.label}>
					{label}
				</label>
			)}
			<select
				ref={ref}
				id={selectId}
				aria-invalid={Boolean(error) || undefined}
				aria-describedby={describedBy}
				className={controlClasses}
				{...props}
			>
				{options.map((opt, idx) => (
					<option
						key={`${idx}-${String(opt.value ?? opt.label ?? "")}`}
						value={opt.value}
						disabled={opt.disabled}
					>
						{opt.label}
					</option>
				))}
			</select>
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
