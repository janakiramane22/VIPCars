import styles from "./StatusBadge.module.css";

export type BadgeKind =
  | "available"
  | "reserved"
  | "sold"
  | "report-available"
  | "report-pending"
  | "inspection-pending"
  | "report-unavailable"
  | "history-available"
  | "history-partial"
  | "history-unavailable";

const KIND_CLASS: Record<BadgeKind, string> = {
  available: styles.availSuccess,
  reserved: styles.availWarning,
  sold: styles.availError,
  "report-available": styles.evidenceVerified,
  "report-pending": styles.evidenceInfo,
  "inspection-pending": styles.evidencePartial,
  "report-unavailable": styles.evidenceNeutral,
  "history-available": styles.evidenceVerified,
  "history-partial": styles.evidencePartial,
  "history-unavailable": styles.evidenceNeutral,
};

function BadgeIcon({ kind }: { kind: BadgeKind }) {
  if (kind === "available") {
    return (
      <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <circle cx="6" cy="6" r="4.5" fill="currentColor" />
      </svg>
    );
  }
  if (kind === "reserved" || kind === "report-pending" || kind === "inspection-pending") {
    return (
      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M7 4v3.2l2 1.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "sold") {
    return (
      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M4.8 4.8l4.4 4.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "history-partial") {
    return (
      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M7 2.2L12.4 11.5H1.6L7 2.2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M7 5.6v2.6M7 9.9v.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "report-available" || kind === "history-available") {
    return (
      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M3 7.4l2.6 2.6L11 4.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 7h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function StatusBadge({ kind, label, className }: { kind: BadgeKind; label: string; className?: string }) {
  return (
    <span className={[styles.badge, KIND_CLASS[kind], className].filter(Boolean).join(" ")}>
      <BadgeIcon kind={kind} />
      <span>{label}</span>
    </span>
  );
}
