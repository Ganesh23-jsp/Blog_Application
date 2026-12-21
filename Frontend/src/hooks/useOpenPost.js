import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

<<<<<<< HEAD
// Navigate to an article while preserving the current page as the modal background
=======
/* Opens a post as a modal on top of the page the person is on. */
>>>>>>> origin/main
export function useOpenPost() {
  const navigate = useNavigate();
  const location = useLocation();
  // Reuse the navigation function while its dependencies remain unchanged
  return useCallback(
    (id) => navigate(`/article/${id}`, { state: { background: location } }),
    [navigate, location]
  );
}
