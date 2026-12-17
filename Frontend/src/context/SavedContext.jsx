/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";

const SavedContext = createContext(null);

/* Bookmarks, stored in the database through /api/saved-posts. */
export function SavedProvider({ children }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const data = await api.savedPosts();
    // A saved post can be null if the original post was deleted.
    setItems((data.savedPosts || []).map((entry) => entry.post).filter(Boolean));
  }, []);

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    api
      .savedPosts()
      .then((data) => {
        if (!cancelled) setItems((data.savedPosts || []).map((entry) => entry.post).filter(Boolean));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const savedPosts = useMemo(() => (token ? items : []), [token, items]);
  const savedIds = useMemo(() => new Set(savedPosts.map((post) => post._id)), [savedPosts]);

  // Save if not saved, remove if saved.
  const toggle = useCallback(
    async (postId) => {
      const isSaved = savedIds.has(postId);
      try {
        if (isSaved) await api.unsavePost(postId);
        else await api.savePost(postId);
      } catch (err) {
        const harmless = (isSaved && err.status === 404) || (!isSaved && err.status === 409);
        if (!harmless) throw err;
      }
      await refresh();
    },
    [savedIds, refresh]
  );

  const value = useMemo(
    () => ({ savedPosts, savedIds, loading: token ? loading : false, toggle }),
    [savedPosts, savedIds, loading, token, toggle]
  );
  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const ctx = useContext(SavedContext);
  if (!ctx) throw new Error("useSaved must be used inside <SavedProvider>");
  return ctx;
}
