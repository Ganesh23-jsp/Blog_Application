import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";

// Create a shared context for managing bookmarked posts
const SavedContext = createContext(null);

export function SavedProvider({ children }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch the latest saved posts after a save or unsave action
  const refresh = useCallback(async () => {
    const data = await api.savedPosts();
    setItems((data.savedPosts || []).map((entry) => entry.post).filter(Boolean));
  }, []);

  // Load saved posts whenever the authentication token changes
  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    api
      .savedPosts()
      .then((data) => {
        if (!cancelled) {
          setItems((data.savedPosts || []).map((entry) => entry.post).filter(Boolean));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      // Prevent outdated requests from updating state after cleanup
      cancelled = true;
    };
  }, [token]);

  // Hide saved posts when the user is not authenticated
  const savedPosts = useMemo(() => (token ? items : []), [token, items]);

  // Create a Set for quickly checking whether a post is bookmarked
  const savedIds = useMemo(
    () => new Set(savedPosts.map((post) => post._id)),
    [savedPosts]
  );

  // Toggle a post's bookmark status and synchronize the saved list with the server
  const toggle = useCallback(
    async (postId) => {
      const isSaved = savedIds.has(postId);

      try {
        if (isSaved) await api.unsavePost(postId);
        else await api.savePost(postId);
      } catch (err) {
        // Treat already-saved or already-removed responses as harmless
        const harmless = (isSaved && err.status === 404) || (!isSaved && err.status === 409);
        if (!harmless) throw err;
      }
      await refresh();
    },
    [savedIds, refresh]
  );

  // Memoize the shared values to avoid unnecessary context updates.
  const value = useMemo(
    () => ({ savedPosts, savedIds, loading: token ? loading : false, toggle }),
    [savedPosts, savedIds, loading, token, toggle]
  );

  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

// Provide a reusable hook for accessing saved-post data
export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used inside <SavedProvider>");
  return ctx;
}