import { useState } from "react";
import { api, ApiError, friendlyMessage } from "../api.js";
import { Link, useLocation, useNavigate } from "react-router";
import anchorfishLogo from "../assets/Anchorfish.svg";
import Button from "./Button.jsx";
import IconButton from "./IconButton.jsx";
import {
  LockIcon,
  PersonIcon,
  VisibilityIcon,
  VisibilityOffIcon,
} from "./Icons.jsx";
import TextField from "./TextField.jsx";
import "./AuthDialog.css";

// backend's rules (credentials schema from back)
const USERNAME_PATTERN = "[A-Za-z0-9_]{3,32}";
const PASSWORD_MIN_LENGTH = 12;

function authErrorMessage(error, isSignup) {
  if (error instanceof ApiError && error.kind === "http") {
    if (!isSignup && error.status === 401) return "That username and password don’t match.";
    if (isSignup && error.status === 409) return "That username is taken. Try another one.";
    if (error.status === 422) {
      const field = error.details[0]?.field ?? "";
      if (field.endsWith("username")) return "Usernames are 3–32 letters, numbers or underscores.";
      if (field.endsWith("password")) return `Passwords need at least ${PASSWORD_MIN_LENGTH} characters.`;
    }
  }
  return friendlyMessage(error);
}

// mode: "login" or "signup". onLogIn(user) is called once signed in.
function AuthDialog({ mode, onLogIn }) {
  const navigate = useNavigate();
  const location = useLocation();
  // Links to /login pass { from } so logging in goes back there. Only our own paths, never another site.
  const from = location.state?.from;
  const returnTo = typeof from === "string" && from.startsWith("/") && !from.startsWith("//") ? from : "/";
  const isSignup = mode === "signup";
  const title = isSignup ? "Create an account" : "Log in";
  const reason = typeof location.state?.reason === "string" ? location.state.reason : "";
  const description = isSignup
    ? "Just a username and a password. No email needed."
    : reason || "Log in to see the links you’ve checked before.";
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setIsSubmitting(true);
    setNotice(isSignup ? "Creating your account..." : "Logging in...");
    try {
      if (isSignup) await api.register(username, password);
      const user = await api.logIn(username, password);
      onLogIn(user);
      navigate(returnTo);
    } catch (error) {
      console.error(isSignup ? "Sign-up failed" : "Login failed", error);
      setNotice(authErrorMessage(error, isSignup));
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className={`auth-dialog auth-dialog--${mode}`} aria-label={title}>
        <Link
          className="auth-dialog__home"
          to="/"
          aria-label="Have I Been Phished home"
        >
          <img className="auth-dialog__logo" src={anchorfishLogo} alt="" />
        </Link>
        <h1 className="auth-dialog__title" key={title}>{title}</h1>
        <p className="auth-dialog__description" key={description}>{description}</p>

        <form className="auth-dialog__form" onSubmit={handleSubmit}>
          <TextField
            label="Username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder={isSignup ? "Choose a username" : ""}
            supportingText="3–32 letters, numbers or underscores."
            pattern={isSignup ? USERNAME_PATTERN : undefined}
            leading={<PersonIcon />}
            required
          />
          <TextField
            label="Password"
            name="password"
            type={passwordVisible ? "text" : "password"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "••••••••" : ""}
            supportingText={`At least ${PASSWORD_MIN_LENGTH} characters.`}
            leading={<LockIcon />}
            trailing={
              <IconButton
                label={passwordVisible ? "Hide password" : "Show password"}
                onClick={() => setPasswordVisible(!passwordVisible)}
              >
                {passwordVisible ? <VisibilityIcon /> : <VisibilityOffIcon />}
              </IconButton>
            }
            minLength={isSignup ? PASSWORD_MIN_LENGTH : undefined}
            required
          />
          <Button type="submit" size="medium" disabled={isSubmitting}>
            {isSignup ? "Create account" : "Log in"}
          </Button>
          <p className="auth-dialog__notice" role="status" aria-live="polite">
            {notice}
          </p>
        </form>

        <p className="auth-dialog__switch">
          {isSignup ? "Already have an account?" : "Don’t have an account?"}{" "}
          {/* Passes the same state on, so switching keeps where to go back to */}
          <Link to={isSignup ? "/login" : "/signup"} state={location.state} onClick={() => setNotice("")}>
            {isSignup ? "Log in" : "Sign up"}
          </Link>
        </p>
      </section>
    </main>
  );
}

export default AuthDialog;
