// Login page: email/username with password, or Google.
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import GoogleSignInButton from "../components/GoogleSignInButton";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

// Shows the sign-in form and handles password login.
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  // Form values and screen state (busy = request in progress).
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Message passed from another page, e.g. "Account created".
  const notice = location.state?.notice;

  // Runs when the form is submitted.
  const submit = async (event) => {
    event.preventDefault();
    if (!identifier.trim() || !password) return setError("Enter your email and password.");
    setBusy(true);
    setError("");
    try {
      // Send the details, save the token, then open the right page.
      const data = await api.login(identifier.trim(), password);
      signIn(data.token);
      navigate(data.user?.role === "admin" ? "/admin" : location.state?.from || "/home", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card glass glass--strong" onSubmit={submit}>
        <Logo size="lg" />
        <p className="eyebrow">The reading room</p>
        <h1>Welcome back.</h1>
        <p className="auth-card__sub">Sign in to pick up where you left off.</p>

        {notice && (
          <p className="notice notice--success" role="status">
            {notice}
          </p>
        )}

        <div className="field">
          <label htmlFor="identifier">Email</label>
          <input id="identifier" className="input" autoComplete="username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="Your email address" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="pw-wrap">
            <input id="password" type={showPassword ? "text" : "password"} className="input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
            <button type="button" className="pw-eye" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        <div className="auth-card__actions">
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign In"}
          </button>
          <Link className="auth-card__aside" to="/forgot-password">
            Forgot password?
          </Link>
        </div>

        {/* Google sign-in option */}
        <GoogleSignInButton />

        <p className="auth-card__switch">
          New to Blogo? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
}