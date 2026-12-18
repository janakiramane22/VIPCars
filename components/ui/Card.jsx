import styles from "./Card.module.css";

export function Card({
  id,
  header,
  footer,
  interactive = false,
  padding = "default",
  children,
  className,
  ...rest
}) {
  return (
    <div
      id={id}
      className={[styles.card, interactive && styles.interactive, className]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      {header && <div className={styles.header}>{header}</div>}
      <div className={padding === "none" ? styles.bodyNone : styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}
