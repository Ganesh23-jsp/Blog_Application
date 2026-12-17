import { BookOpen, Bookmark, FileText, House, PenLine, Search, SlidersHorizontal } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

const LIBRARY = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/explore", label: "Explore", icon: Search },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/myblogs", label: "My Blogs", icon: FileText },
];

const WORKSPACE = [
  { to: "/newstory", label: "New story", icon: PenLine },
  { to: "/settings", label: "Settings", icon: SlidersHorizontal },
];

function NavGroup({ label, items }) {
  return (
    <div className="nav-group">
      <p className="eyebrow nav-group__label">{label}</p>
      {items.map(({ to, label: text, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className="nav-link">
          <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
          <span>{text}</span>
        </NavLink>
      ))}
    </div>
  );
}

export default function Sidebar() {
  const { user, isAuthed } = useAuth();

  return (
    <aside className="sidebar glass">
      <Link to="/" className="sidebar__brand" aria-label="Blogo home">
        <Logo />
      </Link>

      <nav className="sidebar__nav" aria-label="Main">
        <NavGroup label="Library" items={LIBRARY} />
        <NavGroup label="Workspace" items={WORKSPACE} />
      </nav>

      <div className="sidebar__user">
        <p className="eyebrow">Signed in as</p>
        {isAuthed ? (
          <>
            <p className="sidebar__name">@{user?.username || "…"}</p>
            <p className="sidebar__role">Personal journal</p>
          </>
        ) : (
          <>
            <p className="sidebar__name">Guest</p>
            <Link className="sidebar__link" to="/login">
              <BookOpen size={13} aria-hidden="true" /> Sign in
            </Link>
          </>
        )}
      </div>
    </aside>
  );
}
