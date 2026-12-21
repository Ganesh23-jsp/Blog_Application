import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* Only the admin gets in. (The server checks the role again on every request.) */
export default function AdminRoute() {
  const { isAuthed, isAdmin, profileReady } = useAuth();
  const location = useLocation();

  // Require sign-in and a loaded admin profile before rendering admin pages
  if (!isAuthed) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (!profileReady) return <div className="admin-loading">Checking access…</div>;
  if (!isAdmin) return <Navigate to="/home" replace />;
  return <Outlet />;
}
