import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import styles from "./UnauthorizedPage.module.css";

export function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/" className={styles.crumbLink}>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className={styles.crumbCurrent} aria-current="page">
          Access Restricted
        </span>
      </nav>

      <Card className={styles.card}>
        <p className={styles.eyebrow}>VIP CARS Security</p>
        <h1 className={styles.title}>Access Restricted</h1>
        <p className={styles.description}>
          Please sign in with an authorised dealership account to access this page. Authentication
          services are not connected yet.
        </p>

        <div className={styles.actions}>
          <Button type="button" variant="primary" onClick={() => navigate("/admin")}>
            Go to Admin Sign In
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate("/")}>
            Back to Website
          </Button>
        </div>
      </Card>
    </div>
  );
}
