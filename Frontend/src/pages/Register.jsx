import { BookOpen, Eye, Lock, Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import GlassIcon from "../components/GlassIcon";
import { api } from "../lib/api";

/* The create-account screen, styled like the iPhone Settings app:
   glass app icon, an inset grouped list with glass icon tiles, and a glass switch. */
export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!username.trim() || !email.trim() || !password) return setError("Fill in all three fields to continue.");
    if (password.length < 8) return setError("Use at least 8 characters for your password.");
    setBusy(true);
    setError("");
    try {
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
          </div>
        </div>
        <p className="ios-footnote">Use at least 8 characters.</p>

        <div className="ios-group glass-ios">
          <div className="ios-row">
            <GlassIcon icon={Eye} tint="orange" />
            <span className="ios-row__title" id="show-pw-label">
              Show password
            </span>
            <button type="button" role="switch" aria-checked={showPassword} aria-labelledby="show-pw-label" className={`ios-switch${showPassword ? " is-on" : ""}`} onClick={() => setShowPassword((v) => !v)}>
              <span className="ios-switch__knob" />
            </button>
          </div>
        </div>

        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? "Creating…" : "Create Account"}
        </button>

        <p className="auth-card__switch ios-switch-line">
          Already a member? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
