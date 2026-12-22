import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { authService } from "../services/auth/authService.js";
import { useStore } from "../store/useStore.js";
import { upsertUserRecord } from "../services/users/userDirectory.js";
import { firebaseConfigured } from "../services/firebase/firebaseConfig.js";
import {
  createFirebaseAccount,
  sendFirebasePasswordReset,
  signInFirebase,
} from "../services/firebase/firebaseAuth.js";
import "./AuthApp.css";
import logo from "../assets/logo.png";

const REMEMBER_KEY = "omyra:remembered-email";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ERROR_MESSAGES = {
  "auth/email-already-in-use":
    "An account with this email already exists. Sign in instead.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/user-not-found": "Email or password is incorrect.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/weak-password": "Choose a stronger password.",
  "auth/user-disabled": "This account has been disabled. Contact support.",
  "auth/too-many-requests":
    "Too many attempts. Wait a few minutes, then try again.",
  "auth/network-request-failed":
    "No connection. Check your internet and try again.",
};

function readRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_KEY) || "";
  } catch {
    return "";
  }
}

function saveRememberedEmail(email) {
  try {
    if (email) localStorage.setItem(REMEMBER_KEY, email);
    else localStorage.removeItem(REMEMBER_KEY);
  } catch {
    // Storage can be blocked. Signing in should still work.
  }
}

function validate(values, isRegister) {
  const errors = {};

  if (isRegister && !values.name.trim()) errors.name = "Enter your full name.";
  if (!EMAIL_PATTERN.test(values.email.trim()))
    errors.email = "Enter a valid email address.";

  if (!values.password) errors.password = "Enter your password.";
  else if (isRegister && values.password.length < 8)
    errors.password = "Use at least 8 characters.";

  if (isRegister && values.password !== values.confirm)
    errors.confirm = "Passwords do not match.";
  if (isRegister && !values.terms)
    errors.terms = "Accept the terms to continue.";

  return errors;
}

function Field({ id, label, error, children, ...inputProps }) {
  return (
    <div className="oa-field">
      <label htmlFor={id}>{label}</label>
      <div className="oa-control">
        <input
          id={id}
          name={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        {children}
      </div>
      {error && (
        <p className="oa-field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function AuthForm({ isRegister }) {
  const [values, setValues] = useState(() => {
    const email = isRegister ? "" : readRememberedEmail();
    return { name: "", email, password: "", confirm: "", terms: false };
  });
  const [remember, setRemember] = useState(() =>
    Boolean(readRememberedEmail()),
  );
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type, text }
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(null); // "submit" | "reset" | null

  const navigate = useNavigate();
  const location = useLocation();
  const setAuthenticated = useStore((state) => state.setAuthenticated);
  const updateProfile = useStore((state) => state.updateProfile);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setStatus(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const nextErrors = validate(values, isRegister);
    setErrors(nextErrors);
    setStatus(null);

    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      form.elements[firstInvalid]?.focus();
      return;
    }

    const email = values.email.trim();
    const name = values.name.trim();
    const { password } = values;
    setPending("submit");

    try {
      let session;

      if (firebaseConfigured) {
        const user = isRegister
          ? await createFirebaseAccount({ name, email, password })
          : await signInFirebase({ email, password });
        session = {
          name: user.displayName || name || email.split("@")[0],
          email: user.email,
        };
      } else {
        session = isRegister
          ? await authService.register({ name, email })
          : await authService.login({ email });
      }

      if (!isRegister) saveRememberedEmail(remember ? email : "");

      updateProfile({ name: session.name, email: session.email || email });
      await upsertUserRecord({
        name: session.name,
        email: session.email || email,
      });
      setAuthenticated(true);

      // Return people to the page they were trying to open, if any.
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    } catch (caught) {
      setStatus({
        type: "error",
        text:
          ERROR_MESSAGES[caught?.code] ||
          "Something went wrong. Please try again.",
      });
      setPending(null);
    }
  };

  const handlePasswordReset = async (event) => {
    const email = values.email.trim();
    setStatus(null);

    if (!EMAIL_PATTERN.test(email)) {
      setErrors({ email: "Enter your email address to reset your password." });
      event.currentTarget.form.elements.email.focus();
      return;
    }

    if (!firebaseConfigured) {
      setStatus({
        type: "notice",
        text: "Password reset is not available in demo mode.",
      });
      return;
    }

    const sent = {
      type: "notice",
      text: "If an account exists for that email, a reset link is on its way.",
    };
    setPending("reset");

    try {
      await sendFirebasePasswordReset(email);
      setStatus(sent);
    } catch (caught) {
      // Do not reveal whether an email is registered.
      setStatus(
        caught?.code === "auth/user-not-found"
          ? sent
          : {
              type: "error",
              text:
                ERROR_MESSAGES[caught?.code] ||
                "Could not send the reset link. Try again.",
            },
      );
    } finally {
      setPending(null);
    }
  };

  const passwordToggle = (
    <button
      type="button"
      className="oa-toggle"
      onClick={() => setShowPassword((visible) => !visible)}
      aria-label={showPassword ? "Hide password" : "Show password"}
      aria-pressed={showPassword}
    >
      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  );

  const busy = pending !== null;

  return (
    <form className="oa-form" onSubmit={handleSubmit} noValidate>
      <h2>{isRegister ? "Create your account" : "Sign in to OMYRA"}</h2>

      {status && (
        <div
          className={`oa-status oa-status-${status.type}`}
          role={status.type === "error" ? "alert" : "status"}
        >
          {status.text}
        </div>
      )}

      {isRegister && (
        <Field
          id="name"
          label="Full name"
          type="text"
          placeholder="Your name"
          autoComplete="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
        />
      )}

      <Field
        id="email"
        label="Email address"
        type="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="you@example.com"
        autoComplete="email"
        value={values.email}
        onChange={handleChange}
        error={errors.email}
      />

      <Field
        id="password"
        label="Password"
        type={showPassword ? "text" : "password"}
        placeholder={isRegister ? "At least 8 characters" : "Your password"}
        autoComplete={isRegister ? "new-password" : "current-password"}
        value={values.password}
        onChange={handleChange}
        error={errors.password}
      >
        {passwordToggle}
      </Field>

      {isRegister && (
        <Field
          id="confirm"
          label="Confirm password"
          type={showPassword ? "text" : "password"}
          placeholder="Repeat your password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={handleChange}
          error={errors.confirm}
        />
      )}

      {isRegister ? (
        <div className="oa-field">
          <label className="oa-check">
            <input
              type="checkbox"
              name="terms"
              checked={values.terms}
              onChange={handleChange}
              aria-invalid={Boolean(errors.terms)}
            />
            <span>I agree to the Terms and Privacy Policy</span>
          </label>
          {errors.terms && <p className="oa-field-error">{errors.terms}</p>}
        </div>
      ) : (
        <div className="oa-options">
          <label className="oa-check">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
            />
            <span>Remember my email</span>
          </label>
          <button
            type="button"
            className="oa-link"
            onClick={handlePasswordReset}
            disabled={busy}
          >
            {pending === "reset" ? "Sending link..." : "Forgot password?"}
          </button>
        </div>
      )}

      <button className="oa-submit" type="submit" disabled={busy}>
        {pending === "submit"
          ? isRegister
            ? "Creating account..."
            : "Signing in..."
          : isRegister
            ? "Create account"
            : "Sign in"}
      </button>

      <p className="oa-switch">
        {isRegister ? "Already have an account?" : "New to OMYRA?"}{" "}
        <Link to={isRegister ? "/login" : "/register"} state={location.state}>
          {isRegister ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}

export default function AuthApp({ mode = "login" }) {
  const isRegister = mode === "register";

  return (
    <main className="oa-page">
      <section className="oa-visual">
        <Link to="/" className="oa-brand">
          <img src={logo} alt="" className="w-12 rounded-full" />
          OMYRA
        </Link>

        <div className="oa-intro">
          <h1>
            {isRegister ? "Know what is on your plate." : "Welcome back."}
          </h1>
          <p>
            {isRegister
              ? "Explore recipes, compare nutrition and organise your food choices."
              : "Pick up where you left off with your recipes and food choices."}
          </p>
        </div>

        <div className="oa-plate" aria-hidden="true" />
      </section>

      <section className="oa-panel">
        <Link to="/" className="oa-back">
          <ArrowLeft size={18} aria-hidden="true" />
          Back to home
        </Link>

        {/* The key resets errors and passwords when switching between login and register. */}
        <AuthForm key={mode} isRegister={isRegister} />
      </section>
    </main>
  );
}
