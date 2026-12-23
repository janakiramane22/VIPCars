import { Card } from "../ui/Card";
import { formatAccountField, getAccountInitials } from "./accountHelpers";
import styles from "./AccountSummary.module.css";

function UserAvatarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={styles.avatarIcon}>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M4.5 19.5c1.7-3.3 4.4-4.8 7.5-4.8s5.8 1.5 7.5 4.8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AccountSummary({ name, mobile, email, role, status, className }) {
  const displayName = formatAccountField(name);
  const displayMobile = formatAccountField(mobile);
  const displayEmail = formatAccountField(email);
  const displayRole = formatAccountField(role);
  const displayStatus = formatAccountField(status);
  const initials = getAccountInitials(name);

  return (
    <Card className={[styles.card, className].filter(Boolean).join(" ")}>
      <div className={styles.header}>
        <div className={styles.avatar} aria-hidden="true">
          {initials ? <span className={styles.initials}>{initials}</span> : <UserAvatarIcon />}
        </div>
        <div className={styles.identity}>
          <h2 className={styles.name}>{displayName}</h2>
          <p className={styles.roleBadge}>{displayRole}</p>
        </div>
      </div>

      <dl className={styles.detailsGrid}>
        <div className={styles.detailItem}>
          <dt>Full Name</dt>
          <dd>{displayName}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt>Mobile Number</dt>
          <dd>{displayMobile}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt>Email Address</dt>
          <dd>{displayEmail}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt>Account Role</dt>
          <dd>{displayRole}</dd>
        </div>
        <div className={styles.detailItem}>
          <dt>Account Status</dt>
          <dd>{displayStatus}</dd>
        </div>
      </dl>
    </Card>
  );
}
