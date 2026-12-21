import { ArrowLeft, BarChart3, FileText, LogOut, MessageSquare, Users } from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  // Clear the admin authentication session and redirect to the login page
  const logout = () => {
    signOut();
    navigate("/admin/login");
  };

  return (
    <div className="admin">
      <header className="admin__bar">
        <Logo tag="Admin" />
        <span className="admin__chip">{user?.email}</span>
      </header>

      <div className="admin__body">
        <aside className="admin__side">
          <p className="admin__label">Dashboard</p>

          {/* Provide navigation links to the admin dashboard sections */}
          <nav aria-label="Admin">
            <NavLink to="/admin" end className="admin__link">
              <BarChart3 size={16} aria-hidden="true" /> Overview
            </NavLink>
            <NavLink to="/admin/posts" className="admin__link">
              <FileText size={16} aria-hidden="true" /> Articles &amp; Pulses
            </NavLink>
            <NavLink to="/admin/users" className="admin__link">
              <Users size={16} aria-hidden="true" /> Users
            </NavLink>
            <NavLink to="/admin/comments" className="admin__link">
              <MessageSquare size={16} aria-hidden="true" /> Comments
            </NavLink>
          </nav>

          {/* Provide navigation and account actions for administrators */}
          <div className="admin__side-foot">
            <Link to="/home" className="admin__link">
              <ArrowLeft size={16} aria-hidden="true" /> View site
            </Link>
            <button type="button" className="admin__link" onClick={logout}>
              <LogOut size={16} aria-hidden="true" /> Sign out
            </button>
          </div>
        </aside>
        <main className="admin__main">
          
          {/* Render the selected admin page inside the shared layout */}
          <Outlet />
        </main>
      </div>
    </div>
  );
}