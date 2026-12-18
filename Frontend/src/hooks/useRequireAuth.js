import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* Returns a function: call it before an action that needs an account.
   If the person is signed out it sends them to /login and returns false. */
export function useRequireAuth() {
  const { isAuthed } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (isAuthed) return true;
    navigate("/login", { state: { from: location.pathname } });
    return false;
  }, [isAuthed, navigate, location.pathname]);
}
