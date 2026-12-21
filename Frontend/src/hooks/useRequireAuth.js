import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function useRequireAuth() {
  const { isAuthed } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect unauthenticated users to login and preserve their current page.
  return useCallback(() => {
    if (isAuthed) return true;

    navigate("/login", { state: { from: location.pathname } });
    return false;
  }, [isAuthed, navigate, location.pathname]);
}