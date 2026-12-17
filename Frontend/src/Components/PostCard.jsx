import { Bookmark, Check, ClipboardList, Heart, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePostActions } from "../hooks/usePostActions";
import { describePost } from "../lib/posts";
import CommentsModal from "./CommentsModal";

/*
 * One story in a list.
 *  - single click  -> the card is "selected" (glass highlight)
 *  - double click  -> opens the full article (text first, image below)
 *  - Enter key     -> opens the article (keyboard)
 *  - touch screens -> a single tap opens the article (no double-tap there)
 * The picture takes 30% of the card width, as in the design.
 */
export default function PostCard({ post, authorName, extraActions }) {
  const navigate = useNavigate();
  const { liked, likes, saved, copied, like, toggleSave, copyLink } = usePostActions(post);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const { title, excerpt, minutes, date } = describePost(post);
  const handle = authorName || post.author?.username || "unknown";

  const openArticle = () => navigate(`/article/${post._id}`);
  const fromControl = (event) => Boolean(event.target.closest("button, a, input"));

  const handleClick = (event) => {
    if (fromControl(event)) return;
    if (window.matchMedia("(pointer: coarse)").matches) openArticle();
  };
  const handleDoubleClick = (event) => {
    if (!fromControl(event)) openArticle();
  };
  const handleKeyDown = (event) => {
    if (event.target === event.currentTarget && event.key === "Enter") openArticle();
  };

  return (
    <>
      <article
        className="post-card glass"
        tabIndex={0}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        onKeyDown={handleKeyDown}
        aria-label={`${title}, by ${handle}`}
      >
        {post.imageUrl && (
          <div className="post-card__media">
            <img src={post.imageUrl} alt="" loading="lazy" draggable="false" />
          </div>
        )}

        <div className="post-card__body">
          <div className="post-card__top">
            <p className="meta">
              <span className="meta__handle">@{handle}</span>
              <span>{date}</span>
              <span>{minutes} min read</span>
            </p>
            <button
              type="button"
              className={`icon-btn${saved ? " is-on" : ""}`}
              onClick={toggleSave}
              aria-pressed={saved}
              aria-label={saved ? "Remove from saved" : "Save story"}
            >
              <Bookmark size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
            </button>
          </div>

          <h2 className="post-card__title">{title}</h2>
          {excerpt && <p className="post-card__excerpt">{excerpt}</p>}

          <div className="actions">
            <button
              type="button"
              className={`pill${liked ? " is-on" : ""}`}
              onClick={like}
              aria-pressed={liked}
              aria-label={liked ? `Liked, ${likes} likes` : `Like, ${likes} likes`}
            >
              <Heart size={15} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
              <span>{likes}</span>
            </button>
            <button type="button" className="pill pill--icon" onClick={() => setCommentsOpen(true)} aria-label="Open comments">
              <MessageCircle size={15} aria-hidden="true" />
            </button>
            <button type="button" className="pill pill--icon" onClick={copyLink} aria-label="Copy link to story">
              {copied ? <Check size={15} aria-hidden="true" /> : <ClipboardList size={15} aria-hidden="true" />}
            </button>
            {extraActions}
          </div>
        </div>
      </article>

      {commentsOpen && <CommentsModal post={post} onClose={() => setCommentsOpen(false)} />}
    </>
  );
}
