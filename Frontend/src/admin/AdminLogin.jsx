import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { signIn, isAdmin } = useAuth();

  // Store administrator login credentials and request status
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Redirect authenticated administrators to the dashboard
  if (isAdmin) return <Navigate to="/admin" replace />;

  // Validate credentials and authenticate the administrator
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api.login(email.trim(), password);
<<<<<<< HEAD

      // Prevent non-administrator accounts from accessing the admin dashboard
=======
      // Never keep a normal user's token from this screen.
>>>>>>> origin/main
      if (data.user?.role !== "admin") {
        setError("This account doesn't have admin access.");
        setBusy(false);
        return;
      }

      // Store the authentication token and redirect to the admin dashboard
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

        {/* Collect the administrator's email address */}
        <div className="field">
          <label htmlFor="admin-email">Admin email</label>
          <input id="admin-email" type="email" className="input" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin email address" />
        </div>

        {/* Collect the administrator's password */}
        <div className="field">
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" className="input" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Admin password" />
        </div>

        {/* Display authentication errors */}
        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        {/* Prevent duplicate login requests while authentication is processing */}
        <div className="auth-card__actions">
          <button type="submit" className="btn btn--primary" disabled={busy || !email || !password}>
            {busy ? "Checking…" : "Sign In"}
          </button>
        </div>

        {/* Provide navigation back to the main Blogo website */}
        <p className="auth-card__switch">
          <Link to="/">Back to Blogo</Link>
        </p>
      </form>
    </div>
  );
}