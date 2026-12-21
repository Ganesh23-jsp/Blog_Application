import { Bookmark, Check, ClipboardList, Heart, MessageCircle } from "lucide-react";
import { useState } from "react";
import { usePostActions } from "../hooks/usePostActions";
import CommentsModal from "./CommentsModal";

export function SaveButton({ post }) {
  const { saved, toggleSave } = usePostActions(post);
  return (
    <button
      type="button"
      className={`icon-btn${saved ? " is-on" : ""}`}
      onClick={toggleSave}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save"}
    >
      <Bookmark size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}

/* Like (click again to unlike), comments, copy link. `children` adds extra buttons. */
export default function PostActions({ post, withSave = false, children }) {
  const { liked, likes, copied, like, copyLink } = usePostActions(post);
  const [commentsOpen, setCommentsOpen] = useState(false);

  return (
    <>
      {/* Keep the post's engagement actions together and allow optional additions */}
      <div className="actions">
        <button
          type="button"
          className={`pill${liked ? " is-on" : ""}`}
          onClick={like}
          aria-pressed={liked}
          aria-label={liked ? `Unlike (${likes} likes)` : `Like (${likes} likes)`}
        >
          <Heart size={15} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
          <span>{likes}</span>
        </button>
        <button type="button" className="pill pill--icon" onClick={() => setCommentsOpen(true)} aria-label="Open comments">
          <MessageCircle size={15} aria-hidden="true" />
        </button>
        <button type="button" className="pill pill--icon" onClick={copyLink} aria-label="Copy link">
          {copied ? <Check size={15} aria-hidden="true" /> : <ClipboardList size={15} aria-hidden="true" />}
        </button>
        {withSave && <SaveButton post={post} />}
        {children}
      </div>
      {/* Mount the comments overlay only while it is open */}
      {commentsOpen && <CommentsModal post={post} onClose={() => setCommentsOpen(false)} />}
    </>
  );
}
