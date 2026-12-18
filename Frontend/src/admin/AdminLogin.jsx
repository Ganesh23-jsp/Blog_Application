import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { signIn, isAdmin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (isAdmin) return <Navigate to="/admin" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api.login(email.trim(), password);
      // Never keep a normal user's token from this screen.
      if (data.user?.role !== "admin") {
        setError("This account doesn't have admin access.");
        setBusy(false);
        return;
      }
      signIn(data.token);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card glass glass--strong" onSubmit={submit}>
        <Logo size="lg" tag="Admin" />
        <p className="eyebrow">
          <ShieldCheck size={12} aria-hidden="true" /> Restricted area
        </p>
        <h1>
          Admin <em>sign in.</em>
        </h1>
        <p className="auth-card__sub">Only the Blogo administrator can continue.</p>

        <div className="field">
          <label htmlFor="admin-email">Admin email</label>
          <input id="admin-email" type="email" className="input" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin email address" />
        </div>
        <div className="field">
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" className="input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Admin password" />
        </div>

        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        <div className="auth-card__actions">
          <button type="submit" className="btn btn--primary" disabled={busy || !email || !password}>
            {busy ? "Checking…" : "Sign In"}
          </button>
        </div>
        <p className="auth-card__switch">
          <Link to="/">Back to Blogo</Link>
        </p>
      </form>
    </div>
  );
}
