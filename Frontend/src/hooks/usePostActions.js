import { useCallback, useState } from "react";
import { useFeed } from "../context/FeedContext";
import { useSaved } from "../context/SavedContext";
import { useToast } from "../context/ToastContext";
import { useRequireAuth } from "./useRequireAuth";

// Manage post interactions, including likes, bookmarks, and link sharing
export function usePostActions(post) {
  const { byId, like: likeInFeed, unlike: unlikeInFeed } = useFeed();
  const { savedIds, toggle } = useSaved();
  const requireAuth = useRequireAuth();
  const toast = useToast();

  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // Use the latest feed data when available, falling back to the supplied post
  const live = byId.get(post._id) || post;
  const liked = Boolean(live.isLikedByCurrentUser);
  const likes = live.likesCount ?? 0;
  const saved = savedIds.has(post._id);

  // Toggle the post's like status and prevent duplicate requests
  const like = useCallback(async () => {
    if (busy || !requireAuth()) return;

    setBusy(true);
    try {
      if (liked) await unlikeInFeed(post._id);
      else await likeInFeed(post._id);
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  }, [liked, busy, requireAuth, likeInFeed, unlikeInFeed, post._id, toast]);

  // Toggle the bookmark status and notify the user of the result
  const toggleSave = useCallback(async () => {
    if (!requireAuth()) return;

    try {
      const wasSaved = saved;
      await toggle(post._id);
      toast(wasSaved ? "Removed from Saved." : "Saved to your reading list.");
    } catch (err) {
      toast(err.message);
    }
  }, [requireAuth, saved, toggle, post._id, toast]);

  // Copy the article URL to the clipboard and show temporary feedback
  const copyLink = useCallback(async () => {
    const url = `${window.location.origin}/article/${post._id}`;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      toast("Link copied.");
    } catch {
      toast("Copying isn't available here. Copy the address from the article page instead.");
    }
  }, [post._id, toast]);

  return { liked, likes, saved, busy, copied, like, toggleSave, copyLink };
}