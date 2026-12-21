import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

export default function Settings() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  // Store password fields, feedback messages, and submission status
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [status, setStatus] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  // Validate and submit the password change request
  const submit = async (event) => {
    event.preventDefault();
    if (next.length < 8) return setStatus({ type: "error", text: "Use at least 8 characters for the new password." });
    setSaving(true);
    setStatus({ type: "", text: "" });
    try {
      await api.changePassword(current, next, next);
      // Clear the password fields after a successful update
      setCurrent("");
      setNext("");
      setStatus({ type: "success", text: "Password updated." });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Clear the authentication session and redirect to login
  const logout = () => {
    signOut();
    navigate("/login");
  };

  return (
    <AppShell>
      <PageHeader eyebrow="Workspace / Account" title="Make it yours." subtitle="Manage your Blogo account and sign-in details." />

      <form className="card glass form-card" onSubmit={submit}>
        <h2 className="card__title">Change password</h2>
        <div className="field">
          <label htmlFor="current-password">Current password</label>
          <input id="current-password" type="password" autoComplete="current-password" className="input" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="Enter your current password" />
        </div>
        <div className="field">
          <label htmlFor="new-password">New password</label>
          <input id="new-password" type="password" autoComplete="new-password" className="input" value={next} onChange={(e) => setNext(e.target.value)} placeholder="Use at least 8 characters" />
        </div>

        {/* Display password validation or API response messages */}
        {status.text && (
          <p className={`notice notice--${status.type}`} role={status.type === "error" ? "alert" : "status"}>
            {status.text}
          </p>
        )}
        <div>
          <button type="submit" className="btn btn--primary" disabled={saving || !current || !next}>
            {saving ? "Updating…" : "Update Password"}
          </button>
        </div>
      </form>

      <div className="signed-in glass">
        <span>Signed in as @{user?.username || "…"}</span>
        <button type="button" className="btn btn--primary btn--sm" onClick={logout}>
          Sign Out
        </button>
      </div>
    </AppShell>
  );
}
