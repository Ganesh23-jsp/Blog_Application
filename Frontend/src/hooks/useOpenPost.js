import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/* Opens a post as a modal on top of the page the person is on. */
export function useOpenPost() {
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback(
    (id) => navigate(`/article/${id}`, { state: { background: location } }),
    [navigate, location]
  );
}
