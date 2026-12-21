import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../lib/api";

export default function ChangePassword() {
  const navigate = useNavigate();

  //Store the password fields, validation errors, and submission status
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  //Validate and submit the changed password
  const submit = async (event) => {
    event.preventDefault();

    //Validate the new password before checking it
    if (next.length < 8) return setError("Use at least 8 characters for the new password.");
    if (next !== confirm) return setError("The new passwords don't match.");
    setSaving(true);
    setError("");

    try {
      await api.changePassword(current, next, confirm);
      
      //Return to Setting Overview after changing the password
      navigate("/settings", { state: { saved: true } });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="acct__content">
      <Link to="/settings" className="acct__back">
        <ArrowLeft size={14} aria-hidden="true" /> Back to settings
      </Link>
      <h1 className="acct__title">Change password</h1>
      <p className="acct__sub">Choose a new password to keep your account secure.</p>

      <form className="acct__card acct__form" onSubmit={submit}>
        <div className="acct__form-body">
          <div className="acct__field">
            <label htmlFor="cp-current">Current password</label>
            <input id="cp-current" type="password" className="acct__input" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} placeholder="Enter current password" />
          </div>
          <div className="acct__field">
            <label htmlFor="cp-new">New password</label>
            <input id="cp-new" type="password" className="acct__input" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} placeholder="Enter new password" />
            <p className="acct__note">Use at least 8 characters.</p>
          </div>
          <div className="acct__field">
            <label htmlFor="cp-confirm">Confirm new password</label>
            <input id="cp-confirm" type="password" className="acct__input" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter new password" />
          </div>

          {/* Display password validation or API errors */}
          {error && (
            <p className="acct__error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="acct__form-foot">
          <Link to="/settings" className="acct__cancel">
            Cancel
          </Link>
          <button type="submit" className="acct__btn acct__btn--primary" disabled={saving || !current || !next || !confirm}>
            {saving ? "Updating…" : "Update password"}
          </button>
        </div>
      </form>
    </div>
  );
}
