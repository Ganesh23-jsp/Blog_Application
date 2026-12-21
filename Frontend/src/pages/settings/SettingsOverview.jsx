import { Check, ChevronRight, Lock, User } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function SettingsOverview() {
  const location = useLocation();
  const navigate = useNavigate();

  // Display the success banner after changes
  const [showBanner, setShowBanner] = useState(Boolean(location.state?.saved));

  // Dismiss the success banner and clear the navigation state
  const dismiss = () => {
    setShowBanner(false);
    navigate("/settings", { replace: true, state: null });
  };

  return (
    <div className="acct__content">
      <p className="acct__eyebrow">Account settings</p>
      <h1 className="acct__title">Settings</h1>
      <p className="acct__sub">Manage your personal details and sign-in preferences.</p>

      {/* Personal profile settings */}
      <p className="acct__section">Personal details</p>
      <div className="acct__card acct__row">
        <span className="acct__tile">
          <User size={18} aria-hidden="true" />
        </span>
        <div className="acct__row-text">
          <h2>Profile</h2>
          <p>Update your username and see your email address.</p>
        </div>
        <Link to="/settings/profile" className="acct__btn acct__btn--outline">
          Edit profile <ChevronRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {/* New Password Setup settings */}
      <p className="acct__section">Sign-in &amp; security</p>
      <div className="acct__card acct__row">
        <span className="acct__tile">
          <Lock size={18} aria-hidden="true" />
        </span>
        <div className="acct__row-text">
          <h2>Password</h2>
          <p>Change the password you use to sign in.</p>
        </div>
        <Link to="/settings/password" className="acct__btn acct__btn--outline">
          Change password <ChevronRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {/* Display confirmation message after successfully saving account changes */}
      {showBanner && (
        <div className="acct__banner" role="status">
          <span className="acct__banner-icon">
            <Check size={16} aria-hidden="true" />
          </span>
          <div>
            <strong>Changes saved</strong>
            <p>Your account settings are up to date.</p>
          </div>
          <button type="button" className="acct__banner-dismiss" onClick={dismiss}>
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
