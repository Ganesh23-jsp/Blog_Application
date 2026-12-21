import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../lib/api";

function ProfileForm({ user }) {
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  // It store the user name, validation errors and submission status
  const [username, setUsername] = useState(user.username || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Checking the user name is modified
  const unchanged = username.trim() === (user.username || "");

  // Validate and submit the profile updates 
  const submit = async (event) => {
    event.preventDefault();
    if (!username.trim()) return setError("Enter a username.");
    setSaving(true);
    setError("");
    try {
      const data = await api.updateProfile(username.trim());
      
      //update the user details with updated details
      updateUser(data.user);
      //Return the settings overview after details are updated
      navigate("/settings", { state: { saved: true } });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form className="acct__card acct__form" onSubmit={submit}>
      <div className="acct__form-body">
        <div className="acct__field">
          <label htmlFor="ep-name">Username</label>
          <input id="ep-name" className="acct__input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
        </div>
        <div className="acct__field">
          <label htmlFor="ep-email">Email address</label>
          <input id="ep-email" className="acct__input" value={user.email || ""} readOnly aria-describedby="ep-email-note" />
          <p id="ep-email-note" className="acct__note">
            Your email is used to sign in and can&apos;t be changed here yet.
          </p>
        </div>

        {/* Display profile validation or API errors */}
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

        {/* Disable saving when no changes are made or a request is processing */}
        <button type="submit" className="acct__btn acct__btn--primary" disabled={saving || unchanged}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

export default function EditProfile() {
  const { user } = useAuth();

  return (
    <div className="acct__content">
      <Link to="/settings" className="acct__back">
        <ArrowLeft size={14} aria-hidden="true" /> Back to settings
      </Link>
      <h1 className="acct__title">Edit profile</h1>
      <p className="acct__sub">Update the username on your account.</p>

      {/* Render the profile-form once the user details are available */}
      {user ? <ProfileForm user={user} /> : <p className="acct__sub">Loading your details…</p>}
    </div>
  );
}
