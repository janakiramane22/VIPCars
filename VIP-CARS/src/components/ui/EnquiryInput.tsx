import { useId, type ChangeEventHandler, type HTMLInputTypeAttribute } from "react";

type Props = {
  id?: string;
  name?: string;
  autoComplete?: string;
  label: string;
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  placeholder: string;
  type?: HTMLInputTypeAttribute;
  error?: string;
  fullWidth?: boolean;
  styles: Readonly<Record<string, string>>;
};

export function EnquiryInput({
  id,
  name,
  autoComplete,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  error,
  fullWidth,
  styles,
}: Props) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const controlName = name ?? controlId;
  const errorId = `${controlId}-error`;

  return (
    <label
      htmlFor={controlId}
      className={[styles.field, fullWidth && styles.fullWidth].filter(Boolean).join(" ")}
      data-invalid={!!error || undefined}
    >
      <span className={styles.fieldLabel}>{label}</span>
      <input
        id={controlId}
        name={controlName}
        autoComplete={autoComplete}
        type={type}
        inputMode={type === "tel" ? "numeric" : undefined}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <span id={errorId} role="alert" className={styles.errorText}>
          {error}
        </span>
      )}
    </label>
  );
}
