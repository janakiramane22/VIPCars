import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import styles from "./SignupPage.module.css";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Email address is required.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    setMessage(
      "Password recovery is not available yet. Backend integration is pending."
    );
  };

  return (
    <section className={styles.page}>
      <div className={styles.card}>

        <span className={styles.eyebrow}>
          VIP CARS INTERNAL
        </span>

        <h1>Forgot Password?</h1>

        <p className={styles.subtitle}>
          Enter your registered email address to request
          password recovery once the service is available.
        </p>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
        >
          <Input
            label="Registered Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="Enter email address"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
              setMessage("");
            }}
            error={error}
            required
          />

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
            Request Password Reset
          </Button>
        </form>

        <p className={styles.loginText}>
          <Link to="/admin">
            ← Back to Sign In
          </Link>
        </p>

      </div>
    </section>
  );
}

export default ForgotPasswordPage;