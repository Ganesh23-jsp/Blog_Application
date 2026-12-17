import { ArrowLeft, Bookmark, Check, ClipboardList, Heart, MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import CommentsModal from "../components/CommentsModal";
import ImageLightbox from "../components/ImageLightbox";
import { useFeed } from "../context/FeedContext";
import { usePostActions } from "../hooks/usePostActions";
import { api } from "../lib/api";
import { describePost } from "../lib/posts";

function ArticleBody({ post }) {
  const { liked, likes, saved, copied, like, toggleSave, copyLink } = usePostActions(post);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const { title, paragraphs, minutes, date } = describePost(post);

  return (
    <>
      <article className="article glass glass--strong">
        <div className="article__top">
          <p className="meta">
            <span className="meta__handle">@{post.author?.username || "unknown"}</span>
            <span>{date}</span>
            <span>{minutes} min read</span>
          </p>
          <button type="button" className={`icon-btn${saved ? " is-on" : ""}`} onClick={toggleSave} aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save story"}>
            <Bookmark size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
          </button>
        </div>

        <h1 className="article__title">{title}</h1>

        <div className="article__text">
          {paragraphs.map((text, index) => (
            <p key={index} className={index === 0 ? "article__lede" : undefined}>
              {text}
            </p>
          ))}
        </div>

        {/* The picture comes AFTER the text, below it. */}
        {post.imageUrl && (
          <figure className="article__figure">
            <button type="button" onClick={() => setZoomed(true)} aria-label="View picture larger">
              <img src={post.imageUrl} alt={`Picture for ${title}`} />
            </button>
          </figure>
        )}

        <div className="actions">
          <button type="button" className={`pill${liked ? " is-on" : ""}`} onClick={like} aria-pressed={liked} aria-label={liked ? `Liked, ${likes} likes` : `Like, ${likes} likes`}>
            <Heart size={15} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
            <span>{likes}</span>
          </button>
          <button type="button" className="pill pill--icon" onClick={() => setCommentsOpen(true)} aria-label="Open comments">
            <MessageCircle size={15} aria-hidden="true" />
          </button>
          <button type="button" className="pill pill--icon" onClick={copyLink} aria-label="Copy link to story">
            {copied ? <Check size={15} aria-hidden="true" /> : <ClipboardList size={15} aria-hidden="true" />}
          </button>
        </div>
      </article>

      {commentsOpen && <CommentsModal post={post} onClose={() => setCommentsOpen(false)} />}
      {zoomed && <ImageLightbox src={post.imageUrl} onClose={() => setZoomed(false)} />}
    </>
  );
}

export default function Article() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { byId, loading: feedLoading } = useFeed();
  const feedPost = byId.get(id);
  const [fetched, setFetched] = useState(null);
  const [error, setError] = useState("");

  // If the story isn't in the feed (e.g. a shared link), load it directly.
  useEffect(() => {
    if (feedLoading || feedPost) return undefined;
    let cancelled = false;
    api
      .post(id)
      .then((data) => {
        if (!cancelled) setFetched(data.post);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [id, feedLoading, feedPost]);

  const post = feedPost || (fetched?._id === id ? fetched : null);

  return (
    <AppShell wide>
      <div className="back-row glass-soft">
        <button type="button" className="back-btn" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}>
          <ArrowLeft size={14} aria-hidden="true" /> Back to reading
        </button>
      </div>

      {post ? (
        <ArticleBody key={post._id} post={post} />
      ) : error ? (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      ) : (
        <div className="article article--skeleton glass" aria-busy="true" />
      )}
    </AppShell>
  );
}
