import { useCallback, useState } from "react";
import { useFeed } from "../context/FeedContext";
import { useSaved } from "../context/SavedContext";
import { useToast } from "../context/ToastContext";
import { useRequireAuth } from "./useRequireAuth";

/* Like / save / copy-link behaviour shared by the story cards and the article page. */
export function usePostActions(post) {
  const { byId, like: likeInFeed, unlike: unlikeInFeed } = useFeed();
  const { savedIds, toggle } = useSaved();
  const requireAuth = useRequireAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // The feed holds the freshest like count / like status for every post.
  const live = byId.get(post._id) || post;
  const liked = Boolean(live.isLikedByCurrentUser);
  const likes = live.likesCount ?? 0;
  const saved = savedIds.has(post._id);

  const like = useCallback(async () => {
    if (busy || !requireAuth()) return;
    setBusy(true);
    try {
      // Click once to like, click again to unlike.
      if (liked) await unlikeInFeed(post._id);
      else await likeInFeed(post._id);
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  }, [liked, busy, requireAuth, likeInFeed, unlikeInFeed, post._id, toast]);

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
