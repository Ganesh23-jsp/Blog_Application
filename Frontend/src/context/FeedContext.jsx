/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";

const FeedContext = createContext(null);

/* Loads GET /api/posts once and shares it with every page. */
export function FeedProvider({ children }) {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api
      .posts()
      .then((data) => {
        if (cancelled) return;
        setPosts(data.posts || []);
        setError("");
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  const like = useCallback(async (postId) => {
    const data = await api.likePost(postId);
    setPosts((current) =>
      current.map((post) =>
        post._id === postId
          ? { ...post, likesCount: data.post.likesCount, isLikedByCurrentUser: true }
          : post
      )
    );
  }, []);

  const unlike = useCallback(async (postId) => {
    const data = await api.unlikePost(postId);
    setPosts((current) =>
      current.map((post) =>
        post._id === postId
          ? { ...post, likesCount: data.post.likesCount, isLikedByCurrentUser: false }
          : post
      )
    );
  }, []);

  const byId = useMemo(() => new Map(posts.map((post) => [post._id, post])), [posts]);

  const value = useMemo(
    () => ({ posts, byId, loading, error, reload, like, unlike }),
    [posts, byId, loading, error, reload, like, unlike]
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function useFeed() {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error("useFeed must be used inside <FeedProvider>");
  return ctx;
}
