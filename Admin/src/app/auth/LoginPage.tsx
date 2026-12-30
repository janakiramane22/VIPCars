import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { AlertCircle, Eye, EyeOff, Info, LogIn } from "lucide-react";
import { Button, Input } from "../../components/ui";
import shared from "../../styles/AdminFeature.module.css";
import { isValidEmail } from "../../utils/validation";
import { useAuth } from "./useAuth";

interface LoginLocationState {
	from?: string;
}

interface LoginFieldErrors {
	email?: string;
	password?: string;
}

export function LoginPage() {
	const navigate = useNavigate();
	const location = useLocation();
	const { status, authError, isBackendConnected, isPreviewMode = false, login } = useAuth();

	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
	const [submitError, setSubmitError] = useState<string | null>(null);
	const [isSubmitting, setIsSubmitting] = useState(false);

	const rawFrom = (location.state as LoginLocationState | null)?.from;
	const destination =
		typeof rawFrom === "string" && rawFrom.startsWith("/") && rawFrom !== "/login"
			? rawFrom
			: "/";

	if (isBackendConnected && status === "authenticated") {
		return <Navigate to={destination} replace />;
	}

	const displayedError = submitError || authError;

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmedEmail = email.trim();
		const nextErrors: LoginFieldErrors = {};

		if (!trimmedEmail) {
			nextErrors.email = "Email address is required.";
		} else if (!isValidEmail(trimmedEmail)) {
			nextErrors.email = "Enter a valid email address.";
		}
		if (!password) {
			nextErrors.password = "Password is required.";
		}

		if (Object.keys(nextErrors).length > 0) {
			setFieldErrors(nextErrors);
			setSubmitError(null);
			return;
		}

		setFieldErrors({});
		setSubmitError(null);
		if (!isBackendConnected) {
			setSubmitError(
				"Backend authentication service is not connected. Set VITE_API_BASE_URL to sign in.",
			);
			return;
		}

		setIsSubmitting(true);
		try {
			await login(trimmedEmail, password);
			navigate(destination, { replace: true });
		} catch (err: unknown) {
			setSubmitError(
				err instanceof Error
					? err.message
					: "Unable to sign in right now. Please try again.",
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<div className={shared.formFieldsStack}>
			<div>
				<h1 className={shared.emptyTitle}>Admin Sign In</h1>
				<p className={shared.emptyDesc}>
					Sign in with your dealership account to access VIP CARS Admin.
				</p>
			</div>

			{import.meta.env.DEV && isPreviewMode ? (
				<div role="status" className={shared.noticeBanner}>
					<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
					<p>
						Local Preview Mode active. Demo credentials:{" "}
						<code>demo@vipcars.test</code> / <code>Demo@12345</code>
					</p>
				</div>
			) : (
				!isBackendConnected && (
					<div role="status" className={shared.noticeBanner}>
						<Info size={16} className={shared.boundaryIcon} aria-hidden="true" />
						<p>
							Backend API is not configured. Set <code>VITE_API_BASE_URL</code>{" "}
							to enable sign-in.
						</p>
					</div>
				)
			)}

			{displayedError && (
				<div role="alert" className={shared.noticeBanner}>
					<AlertCircle
						size={16}
						className={shared.boundaryIcon}
						aria-hidden="true"
					/>
					<p>{displayedError}</p>
				</div>
			)}

			<form
				onSubmit={handleSubmit}
				noValidate
				className={shared.formFieldsStack}
			>
				<Input
					label="Email address"
					type="email"
					autoComplete="email"
					required
					placeholder="name@dealership.com"
					disabled={!isBackendConnected || isSubmitting}
					value={email}
					onChange={(e) => {
						setEmail(e.target.value);
						if (fieldErrors.email) {
							setFieldErrors((prev) => ({ ...prev, email: undefined }));
						}
					}}
					error={fieldErrors.email}
				/>
				<div style={{ position: "relative" }}>
					<Input
						label="Password"
						type={showPassword ? "text" : "password"}
						autoComplete="current-password"
						required
						placeholder="Enter your password"
						disabled={!isBackendConnected || isSubmitting}
						value={password}
						onChange={(e) => {
							setPassword(e.target.value);
							if (fieldErrors.password) {
								setFieldErrors((prev) => ({ ...prev, password: undefined }));
							}
						}}
						error={fieldErrors.password}
					/>
					<button
						type="button"
						onClick={() => setShowPassword((prev) => !prev)}
						aria-label={showPassword ? "Hide password" : "Show password"}
						disabled={!isBackendConnected || isSubmitting}
						style={{
							position: "absolute",
							right: "0.625rem",
							top: "2.15rem",
							background: "transparent",
							border: "none",
							padding: "0.25rem",
							cursor: "pointer",
							color: "var(--color-text-secondary)",
							display: "inline-flex",
							alignItems: "center",
						}}
					>
						{showPassword ? (
							<EyeOff size={16} aria-hidden="true" />
						) : (
							<Eye size={16} aria-hidden="true" />
						)}
					</button>
				</div>
				<Button
					type="submit"
					variant="primary"
					disabled={!isBackendConnected || isSubmitting}
					isLoading={isSubmitting}
					leftIcon={<LogIn size={16} aria-hidden="true" />}
				>
					{isSubmitting ? "Signing In…" : "Sign In"}
				</Button>
			</form>
		</div>
	);
}
