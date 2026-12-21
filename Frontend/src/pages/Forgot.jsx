import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { api } from "../lib/api";

export default function Forgot() {
  const navigate = useNavigate();

  // Store password reset steps, form values, and request status
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  // Handle API requests and error management
  const run = async (task) => {
    setBusy(true);
    setError("");
    try {
      await task();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Request a password reset OTP using the registered email address
  const sendCode = (event) => {
    event.preventDefault();
    run(async () => {
      await api.forgotPassword(email.trim());
      setInfo("If that email has an account, a 6-digit code is on its way. It expires in 5 minutes.");
      setStep(2);
    });
  };

  // Verify the OTP and obtain a temporary password reset token
  const checkCode = (event) => {
    event.preventDefault();

    run(async () => {
      const data = await api.verifyOtp(email.trim(), otp.trim());
      setResetToken(data.resetToken);
      setInfo("");
      setStep(3);
    });
  };

  // Validate and submit the new password
  const saveNew = (event) => {
    event.preventDefault();

    if (password.length < 8) return setError("Use at least 8 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");

    run(async () => {
      await api.resetPassword(resetToken, password, confirm);

      // Redirect to login after a successful password reset
      navigate("/login", { state: { notice: "Password updated. Sign in with the new one." } });
    });
  };

  // Display the heading and description for the current reset step
  const heading = ["", "Forgot it?", "Check your email.", "A fresh start."][step];
  const sub = [
    "",
    "Enter your email and we'll send a 6-digit code.",
    "Type the code we sent to unlock a new password.",
    "Choose a new password for your account.",
  ][step];

  return (
    <div className="auth-page">
      {/* Switch form submission logic based on the current reset step */}
      <form className="auth-card glass glass--strong" onSubmit={[null, sendCode, checkCode, saveNew][step]}>
        <Logo size="lg" />
        <p className="eyebrow">Step {step} of 3</p>
        <h1>{heading}</h1>
        <p className="auth-card__sub">{sub}</p>

        {/* Display informational messages during the reset process */}
        {info && (
          <p className="notice notice--success" role="status">
            {info}
          </p>
        )}

        {/* Step 1: Collect the registered email address */}
        {step === 1 && (
          <div className="field">
            <label htmlFor="fp-email">Email</label>
            <input id="fp-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" autoComplete="email" />
          </div>
        )}

        {/* Step 2: Collect and verify the OTP */}
        {step === 2 && (
          <div className="field">
            <label htmlFor="fp-otp">6-digit code</label>
            <input id="fp-otp" className="input" inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} placeholder="000000" autoComplete="one-time-code" />
          </div>
        )}

        {/* Step 3: Collect and confirm the new password */}
        {step === 3 && (
          <>
            <div className="field">
              <label htmlFor="fp-new">New password</label>
              <input id="fp-new" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Use at least 8 characters" autoComplete="new-password" />
            </div>

            <div className="field">
              <label htmlFor="fp-confirm">Confirm password</label>
              <input id="fp-confirm" type="password" className="input" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Type it once more" autoComplete="new-password" />
            </div>
          </>
        )}

        {/* Display validation and API errors */}
        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        <div className="auth-card__actions">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? "One moment…" : ["", "Send code", "Verify code", "Update Password"][step]}
          </button>
        </div>

        <p className="auth-card__switch">
          Remembered it? <Link to="/login">Back to sign in</Link>
        </p>
      </form>
    </div>
  );
}