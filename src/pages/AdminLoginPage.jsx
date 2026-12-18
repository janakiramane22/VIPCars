import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import styles from "./AdminLoginPage.module.css";

export function AdminLoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();

    const newErrors = {};

    if (!identifier.trim()) {
      newErrors.identifier = "Enter your email or staff ID.";
    }

    if (!password) {
      newErrors.password = "Enter your password.";
    }

    setErrors(newErrors);
    setMessage("");

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setMessage(
      "Authentication server is not connected yet. Backend verification is required."
    );
  };

  return (
    <section className={styles.page}>
      <nav
        className={styles.breadcrumb}
        aria-label="Breadcrumb"
      >
        <Link to="/">Home</Link>

        <span aria-hidden="true">/</span>

        <span aria-current="page">
          Admin Sign In
        </span>
      </nav>

      <div className={styles.card}>

        <p className={styles.eyebrow}>
          VIP CARS INTERNAL
        </p>

        <h1 className={styles.title}>
          Admin Sign In
        </h1>

        <p className={styles.subtitle}>
          Sign in with your authorised dealership account.
        </p>

        <form
          className={styles.form}
          onSubmit={handleLogin}
          noValidate
        >
          <Input
            label="Email or Staff ID"
            name="identifier"
            type="text"
            placeholder="Enter email or staff ID"
            autoComplete="username"
            value={identifier}
            onChange={(event) => {
              setIdentifier(event.target.value);
              setErrors((previous) => ({
                ...previous,
                identifier: "",
              }));
              setMessage("");
            }}
            error={errors.identifier}
            required
          />

          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setErrors((previous) => ({
                ...previous,
                password: "",
              }));
              setMessage("");
            }}
            error={errors.password}
            required
            endAdornment={
              <button
                className={styles.passwordToggle}
                type="button"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            }
          />

          <div className={styles.forgotPassword}>
            <Link to="/admin/forgot-password">
              Forgot Password?
            </Link>
          </div>

          {message && (
            <p className={styles.notice} role="status">
              {message}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            fullWidth
          >
            Sign In
          </Button>

          <div className={styles.divider}>
            <span>OR</span>
          </div>

          <Link
            to="/admin/signup"
            className={styles.signupButton}
          >
            Sign Up
          </Link>

          <Link to="/" className={styles.backLink}>
            ← Back to Website
          </Link>

        </form>
      </div>
    </section>
  );
}

export default AdminLoginPage;