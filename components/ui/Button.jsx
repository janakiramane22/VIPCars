import styles from "./Button.module.css";

export function Button({
  variant = "primary",
  type = "button",
  disabled = false,
  fullWidth = false,
  loading = false,
  label,
  children,
  href,
  className,
  onClick,
  ...rest
}) {
  const classes = [
    styles.btn,
    styles[variant] ?? styles.primary,
    fullWidth && styles.fullWidth,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = loading ? "Loading…" : (children ?? label);

  if (href !== undefined) {
    return (
      <a
        href={href}
        className={classes}
        aria-disabled={disabled || loading || undefined}
        aria-busy={loading || undefined}
        onClick={onClick}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
      {...rest}
    >
      {content}
    </button>
  );
}
