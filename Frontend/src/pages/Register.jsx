// Register page: create an account with a form, or continue with Google.
import { BookOpen, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GoogleSignInButton from "../components/GoogleSignInButton";
import GlassIcon from "../components/GlassIcon";
import { api } from "../lib/api";

// Shows the sign-up form and creates the account.
export default function Register() {
  const navigate = useNavigate();
  // Form values and screen state (busy = request in progress).
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Check the fields first, then ask the server to create the account.
  const submit = async (event) => {
    event.preventDefault();
    if (!username.trim() || !email.trim() || !password) return setError("Fill in all three fields to continue.");
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    setBusy(true);
    setError("");
    try {
      // On success, go to Login with a success message.
      await api.register(username.trim(), email.trim(), password);
      navigate("/login", { state: { notice: "Account created. Sign in to begin." } });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth-page ios-page">
      <form className="ios-panel" onSubmit={submit}>
        <header className="ios-hero">
          <GlassIcon icon={BookOpen} tint="violet" size={84} />
          <p className="eyebrow">The reading room</p>
          <h1>Join Blogo.</h1>
          <p className="ios-hero__sub">Save the stories you love. Publish your own.</p>
        </header>

        <div className="ios-group glass-ios">
          <div className="ios-row">
            <GlassIcon icon={UserRound} tint="blue" />
            <label htmlFor="reg-username">Username</label>
            <input id="reg-username" className="ios-input" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Choose a username" />
          </div>
          <div className="ios-row">
            <GlassIcon icon={Mail} tint="pink" />
            <label htmlFor="reg-email">Email</label>
            <input id="reg-email" type="email" className="ios-input" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" />
          </div>
          <div className="ios-row">
            <GlassIcon icon={Lock} tint="green" />
            <label htmlFor="reg-password">Password</label>
            <input id="reg-password" type={showPassword ? "text" : "password"} className="ios-input" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
            <button type="button" className="pw-eye" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <p className="ios-footnote">Use at least 8 characters.</p>

        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? "Creating…" : "Create Account"}
        </button>

        {/* Google creates the account on first sign-in */}
        <GoogleSignInButton />

        <p className="auth-card__switch ios-switch-line">
          Already a member? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}