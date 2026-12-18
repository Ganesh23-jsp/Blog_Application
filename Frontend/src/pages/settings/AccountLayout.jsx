import { ArrowLeft, LayoutGrid, Layers, Lock, LogOut, User } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

/* Shared frame for the three Settings screens: top bar + left menu. */
export default function AccountLayout() {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const logout = () => {
    signOut();
    navigate("/login");
  };

  return (
    <div className="acct">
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

          <div className="acct__side-foot">
            <Link to="/home" className="acct__link">
              <ArrowLeft size={16} aria-hidden="true" /> Back to Blogo
            </Link>
            <button type="button" className="acct__link" onClick={logout}>
              <LogOut size={16} aria-hidden="true" /> Sign out
            </button>
          </div>
        </aside>

        <main className="acct__main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
