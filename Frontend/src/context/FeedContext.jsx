import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";

// Create a shared context for application feed data
const FeedContext = createContext(null);

// Manage post data, loading states, and feed interactions
export function FeedProvider({ children }) {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nonce, setNonce] = useState(0);

  // Fetch posts whenever authentication changes or a refresh is requested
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

    // Prevent outdated requests from updating state after cleanup
    return () => {
      cancelled = true;
    };
  }, [token, nonce]);

  // Trigger a fresh feed request without recreating the provider
  const reload = useCallback(() => setNonce((n) => n + 1), []);

  // Update the matching post with the server's latest like information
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

  // Update the matching post after removing the current users like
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

  // Create a lookup map for retrieving posts by their IDs
  const byId = useMemo(() => new Map(posts.map((post) => [post._id, post])), [posts]);

  // Memoize the shared feed values to avoid unnecessary context updates
  const value = useMemo(
    () => ({ posts, byId, loading, error, reload, like, unlike }),
    [posts, byId, loading, error, reload, like, unlike]
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

// Provide a reusable hook for accessing shared feed data
export function useFeed() {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error("useFeed must be used inside <FeedProvider>");
  return ctx;
}