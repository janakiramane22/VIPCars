import { Button } from "./Button";
import styles from "./ErrorState.module.css";

export function ErrorState({
  title = "Unable to load content",
  message = "Please try again in a moment.",
  onRetry,
  retryLabel = "Try again",
  className,
}) {
  return (
    <div
      className={[styles.container, className].filter(Boolean).join(" ")}
      role="alert"
    >
      <h2 className={styles.heading}>{title}</h2>
      {message && <p className={styles.message}>{message}</p>}
      {typeof onRetry === "function" && (
        <Button variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
