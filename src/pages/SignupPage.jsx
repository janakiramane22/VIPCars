import { useState } from "react";
import { Link } from "react-router-dom";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import styles from "./SignupPage.module.css";

export function SignupPage() {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      ...(name === "password"
        ? { confirmPassword: "" }
        : {}),
    }));

    setMessage("");
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Name is required.";
    }

    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      newErrors.mobile = "Enter a valid 10-digit mobile number.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (form.password.length < 8) {
      newErrors.password = "Enter at least 8 characters.";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    return newErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationErrors = validateForm();

    setErrors(validationErrors);
    setMessage("");

    if (Object.keys(validationErrors).length !== 0) {
      return;
    }

    setMessage(
      "Account creation is not available yet. Backend integration is pending."
    );
  };

  return (
    <section className={styles.page}>
      <div className={styles.card}>

        <span className={styles.eyebrow}>
          VIP CARS INTERNAL
        </span>

        <h1>Create Account</h1>

        <p className={styles.subtitle}>
          Registration for authorised dealership staff.
        </p>

        <form
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
        >
          <Input
            label="Full Name"
            name="name"
            type="text"
            placeholder="Enter your name"
            autoComplete="name"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
            required
          />

          <Input
            label="Mobile Number"
            name="mobile"
            type="tel"
            inputMode="numeric"
            placeholder="Enter mobile number"
            autoComplete="tel"
            maxLength={10}
            value={form.mobile}
            onChange={handleChange}
            error={errors.mobile}
            required
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="Enter email address"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            required
          />

          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            required
          />

          <Input
            label="Confirm Password"
            name="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Confirm your password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
          />

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={(event) =>
                setShowPassword(event.target.checked)
              }
            />
            Show Password
          </label>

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
            Sign Up
          </Button>
        </form>

        <p className={styles.loginText}>
          Already have an account?{" "}
          <Link to="/admin">Sign In</Link>
        </p>

        <Link to="/" className={styles.backLink}>
          ← Back to Website
        </Link>

      </div>
    </section>
  );
}

export default SignupPage;