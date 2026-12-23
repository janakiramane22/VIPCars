import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import styles from "./AdminLoginPage.module.css";

function EyeIcon({ visible }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {visible ? (
        <>
          <path
            d="M3 3l14 14M8.5 8.5a2.1 2.1 0 003 3M6.2 6.4C4.5 7.4 3.2 8.9 2.5 10c1.4 2.3 4.2 4.5 7.5 4.5 1.3 0 2.5-.3 3.6-.9M9.3 5.5c.2 0 .5-.1.7-.1 3.3 0 6.1 2.2 7.5 4.6-.5.9-1.2 1.8-2.1 2.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M2.5 10C3.9 7.6 6.7 5.4 10 5.4s6.1 2.2 7.5 4.6c-1.4 2.4-4.2 4.6-7.5 4.6S3.9 12.4 2.5 10z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

const BACKEND_PENDING_STATUS =
  "Authentication server is not connected yet. Backend verification is required before access can be granted.";

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ identifier: "", password: "" });
  const [statusMessage, setStatusMessage] = useState("");

  function handleIdentifierChange(event) {
    const nextValue = event.target.value;
    setIdentifier(nextValue);
    setStatusMessage("");
    if (fieldErrors.identifier && nextValue.trim()) {
      setFieldErrors((prev) => ({ ...prev, identifier: "" }));
    }
  }

  function handlePasswordChange(event) {
    const nextValue = event.target.value;
    setPassword(nextValue);
    setStatusMessage("");
    if (fieldErrors.password && nextValue) {
      setFieldErrors((prev) => ({ ...prev, password: "" }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage("");

    const nextErrors = {
      identifier: identifier.trim() ? "" : "Please enter your email or staff ID.",
      password: password ? "" : "Please enter your password.",
    };

    setFieldErrors(nextErrors);

    if (nextErrors.identifier || nextErrors.password) {
      return;
    }

    setStatusMessage(BACKEND_PENDING_STATUS);
  }

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/" className={styles.crumbLink}>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span className={styles.crumbCurrent} aria-current="page">
          Admin Sign In
        </span>
      </nav>

      <section className={styles.card} aria-labelledby="admin-login-heading">
        <p className={styles.eyebrow}>VIP CARS Internal</p>
        <h1 id="admin-login-heading" className={styles.title}>
          Admin &amp; Staff Sign In
        </h1>
        <p className={styles.subtitle}>Sign in with your authorised dealership account.</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Input
            id="admin-identifier"
            name="username"
            type="text"
            label="Email or Staff ID"
            placeholder="admin@vipcarscoimbatore.in"
            autoComplete="username"
            required
            value={identifier}
            onChange={handleIdentifierChange}
            error={fieldErrors.identifier}
          />

          <Input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            label="Password"
            autoComplete="current-password"
            required
            value={password}
            onChange={handlePasswordChange}
            error={fieldErrors.password}
            endAdornment={
              <button
                type="button"
                className={styles.visibilityBtn}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                <EyeIcon visible={showPassword} />
              </button>
            }
          />

          {statusMessage && (
            <p className={styles.status} role="status">
              {statusMessage}
            </p>
          )}

          <div className={styles.actions}>
            <Button type="submit" variant="primary">
              Sign In
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate("/")}>
              Back to Website
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
