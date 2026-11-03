import { useState } from "react";
import anchorfishLogo from "../assets/Anchorfish.svg";
import Button from "./Button.jsx";
import Dialog from "./Dialog.jsx";
import IconButton from "./IconButton.jsx";
import {
  LockIcon,
  PersonIcon,
  VisibilityIcon,
  VisibilityOffIcon,
} from "./Icons.jsx";
import TextField from "./TextField.jsx";
import "./AuthDialog.css";

function AuthDialog({ mode }) {
  const isSignup = mode === "signup";
  const title = isSignup ? "Create an account" : "Log in";
  const description = isSignup
    ? "Just a username and a password. No email needed."
    : "Log in to see the links you’ve checked before.";
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [notice, setNotice] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setNotice(
      isSignup
        ? "Account creation isn’t connected yet."
        : "Account sign-in isn’t connected yet.",
    );
  }

  function closeDialog() {
    window.location.hash = "home";
  }

  function handleDialogKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog();
    }
  }

  return (
    <Dialog
      className="dialog auth-dialog"
      open
      title={title}
      onClose={closeDialog}
      onKeyDown={handleDialogKeyDown}
      aria-label={title}
    >
      <div className="auth-dialog__content">
        <a
          className="auth-dialog__home"
          href="#home"
          aria-label="Have I Been Phished home"
        >
          <img className="auth-dialog__logo" src={anchorfishLogo} alt="" />
        </a>
        <h1 className="auth-dialog__title">{title}</h1>
        <p className="auth-dialog__description">{description}</p>

        <form className="auth-dialog__form" onSubmit={handleSubmit}>
          <TextField
            label="Username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder={isSignup ? "Choose a username" : ""}
            supportingText={
              isSignup ? "This is the name shown on your account." : ""
            }
            leading={<PersonIcon />}
            required
          />
          <TextField
            label="Password"
            name="password"
            type={passwordVisible ? "text" : "password"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "••••••••" : ""}
            supportingText={isSignup ? "At least 8 characters." : ""}
            leading={<LockIcon />}
            trailing={
              <IconButton
                label={passwordVisible ? "Hide password" : "Show password"}
                onClick={() => setPasswordVisible(!passwordVisible)}
              >
                {passwordVisible ? <VisibilityIcon /> : <VisibilityOffIcon />}
              </IconButton>
            }
            minLength={isSignup ? 8 : undefined}
            required
          />
          <Button type="submit" size="medium">
            {isSignup ? "Create account" : "Log in"}
          </Button>
          <p className="auth-dialog__notice" role="status" aria-live="polite">
            {notice}
          </p>
        </form>

        <p className="auth-dialog__switch">
          {isSignup ? "Already have an account?" : "Don’t have an account?"}{" "}
          <a href={isSignup ? "#login" : "#signup"}>
            {isSignup ? "Log in" : "Sign up"}
          </a>
        </p>
      </div>
    </Dialog>
  );
}

export default AuthDialog;
