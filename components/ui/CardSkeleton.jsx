import { Card } from "./Card";
import styles from "./CardSkeleton.module.css";

export function CardSkeleton({
  showMedia = true,
  lines = 3,
  showFooter = true,
  label = "Loading card…",
  className,
}) {
  const safeLines = Math.max(1, Math.min(6, lines));

  return (
    <Card padding="none" className={className}>
      <div className={styles.skeleton} role="status" aria-live="polite">
        <span className="sr-only">{label}</span>
        {showMedia && (
          <div className={styles.media} aria-hidden="true">
            <div className={styles.mediaPulse} />
          </div>
        )}
        <div className={styles.body} aria-hidden="true">
          {Array.from({ length: safeLines }).map((_, index) => (
            <div
              key={index}
              className={[
                styles.line,
                index === 0 && styles.lineTitle,
                index === safeLines - 1 && safeLines > 1 && styles.lineShort,
              ]
                .filter(Boolean)
                .join(" ")}
            />
          ))}
          {showFooter && (
            <div className={styles.footer}>
              <div className={styles.footerBar} />
              <div className={styles.footerBar} />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
