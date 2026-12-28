import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export function useOpenPost() {
  const navigate = useNavigate();
  const location = useLocation();
  return useCallback(
    (id) => navigate(`/article/${id}`, { state: { background: location } }),
    [navigate, location]
  );
}
