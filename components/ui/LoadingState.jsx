import styles from "./LoadingState.module.css";

export function LoadingState({ message = "Loading…", className }) {
  return (
    <div
      className={[styles.container, className].filter(Boolean).join(" ")}
      role="status"
      aria-live="polite"
    >
      <span className={styles.spinner} aria-hidden="true" />
      {message && <p className={styles.message}>{message}</p>}
    </div>
  );
}
