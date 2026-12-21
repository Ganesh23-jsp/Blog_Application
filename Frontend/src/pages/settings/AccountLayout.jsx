import { ArrowLeft, LayoutGrid, Layers, Lock, LogOut, User } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AccountLayout() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  // Clear the authentication session and redirect to login.
  const logout = () => {
    signOut();
    navigate("/login");
  };

  return (
    <div className="acct">
      {/* Account settings header */}
      <header className="acct__bar">
        <div className="acct__brand">
          <span className="acct__logo">
            <Layers size={18} aria-hidden="true" />
          </span>
          <strong>Account center</strong>
        </div>
        <span className="acct__chip">Personal account</span>
      </header>

      <div className="acct__body">
        {/* Account settings sidebar navigation */}
        <aside className="acct__side">
          <p className="acct__label">Account</p>
          <nav aria-label="Account settings">
            <NavLink to="/settings" end className="acct__link">
              <LayoutGrid size={16} aria-hidden="true" /> Overview
            </NavLink>
            <NavLink to="/settings/profile" className="acct__link">
              <User size={16} aria-hidden="true" /> Profile
            </NavLink>
            <NavLink to="/settings/password" className="acct__link">
              <Lock size={16} aria-hidden="true" /> Password
            </NavLink>
          </nav>

          {/* Navigation to Bloggo or Sign out actions */}
          <div className="acct__side-foot">
            <Link to="/home" className="acct__link">
              <ArrowLeft size={16} aria-hidden="true" /> Back to Blogo
            </Link>
            <button type="button" className="acct__link" onClick={logout}>
              <LogOut size={16} aria-hidden="true" /> Sign out
            </button>
          </div>
        </aside>

        {/* Render the selected settings page inside the account layout */}
        <main className="acct__main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
