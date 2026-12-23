import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AccountSummary } from "../components/account/AccountSummary";
import { LogoutDialog } from "../components/account/LogoutDialog";
import { Button } from "../components/ui/Button";
import styles from "./AccountPage.module.css";

export function AccountPage({ account = null, onLogout }) {
  const navigate = useNavigate();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const hasVerifiedLogout = Boolean(account && typeof onLogout === "function");

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/" className={styles.crumbLink}>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className={styles.crumbCurrent} aria-current="page">
          My Account
        </span>
      </nav>

      <header className={styles.header}>
        <p className={styles.eyebrow}>VIP CARS Account</p>
        <h1 className={styles.title}>My Account</h1>
        <p className={styles.subtitle}>
          Account summary and session controls for verified dealership accounts.
        </p>
      </header>

      <AccountSummary
        name={account?.name}
        mobile={account?.mobile}
        email={account?.email}
        role={account?.role}
        status={account?.status}
      />

      <div className={styles.actions}>
        <Button
          type="button"
          variant="primary"
          disabled={!hasVerifiedLogout}
          onClick={() => setLogoutOpen(true)}
        >
          Logout
        </Button>
        <Button type="button" variant="secondary" onClick={() => navigate("/")}>
          Back to Website
        </Button>
      </div>

      {!hasVerifiedLogout && (
        <p className={styles.notice} role="status">
          Backend session management is not connected yet. Logout is disabled until a verified
          account session is active.
        </p>
      )}

      <LogoutDialog
        isOpen={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={hasVerifiedLogout ? onLogout : undefined}
      />
    </div>
  );
}
