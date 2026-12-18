import { useId } from "react";
import styles from "./FormField.module.css";

export function Input({
  id,
  name,
  label,
  type = "text",
  placeholder,
  required = false,
  disabled = false,
  helperText,
  error,
  endAdornment,
  fullWidth = true,
  className,
  ...rest
}) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const controlName = name ?? controlId;
  const helperId = `${controlId}-helper`;
  const errorId = `${controlId}-error`;

  const describedBy = [error && errorId, helperText && helperId].filter(Boolean).join(" ") || undefined;

  const inputElement = (
    <input
      id={controlId}
      name={controlName}
      type={type}
      placeholder={placeholder}
      required={required}
      disabled={disabled}
      aria-invalid={Boolean(error) || undefined}
      aria-describedby={describedBy}
      className={[
        styles.control,
        endAdornment && styles.withAdornment,
        error && styles.controlError,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    />
  );

  return (
    <div className={[styles.field, fullWidth && styles.fullWidth, className].filter(Boolean).join(" ")}>
      {label && (
        <label htmlFor={controlId} className={styles.label}>
          <span>{label}</span>
          {required && (
            <span className={styles.requiredMark} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {endAdornment ? (
        <div className={styles.inputWrap}>
          {inputElement}
          <div className={styles.adornment}>{endAdornment}</div>
        </div>
      ) : (
        inputElement
      )}
      {helperText && (
        <span id={helperId} className={styles.helperText}>
          {helperText}
        </span>
      )}
      {error && (
        <span id={errorId} role="alert" className={styles.errorText}>
          {error}
        </span>
      )}
    </div>
  );
}
