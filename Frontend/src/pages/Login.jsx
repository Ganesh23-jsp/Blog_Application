import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import GoogleSignInButton from "../components/GoogleSignInButton";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

// Display the login form and handle email/password authentication
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();

  // Store login-form values, password visibility, and request status
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Display a message passed from another page, such as successful registration
  const notice = location.state?.notice;

  // Validate credentials and authenticate the user
  const submit = async (event) => {
    event.preventDefault();

    if (!identifier.trim() || !password) {
      return setError("Enter your email and password.");
    }

    setBusy(true);
    setError("");

    try {
      // Authenticate the user and store the returned token in the auth context
      const data = await api.login(identifier.trim(), password);
      signIn(data.token);

      // Redirect admins to the admin dashboard and other users to their intended page
      navigate(
        data.user?.role === "admin" ? "/admin" : location.state?.from || "/home",
        { replace: true }
      );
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
        <p className="auth-card__sub">
          Sign in to pick up where you left off.
        </p>

        {/* Display any success message received from another page */}
        {notice && (
          <p className="notice notice--success" role="status">
            {notice}
          </p>
        )}

        <div className="field">
          <label htmlFor="identifier">Email</label>
          <input
            id="identifier"
            className="input"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Your email address"
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>

          <div className="pw-wrap">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              className="input"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />

            {/* Toggle password visibility without submitting the form */}
            <button
              type="button"
              className="pw-eye"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Display validation or authentication errors */}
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

        {/* Google authentication as an alternative sign-in method */}
        <GoogleSignInButton />

        <p className="auth-card__switch">
          New to Blogo? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </div>
  );
}