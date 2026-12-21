import { Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { describePost, timeAgo } from "../lib/posts";
import Avatar from "./Avatar";
import Overlay from "./Overlay";

/* Instagram-style comments: a fixed-size card, a scrolling list, and a
   "Post" bar pinned to the bottom. */
export default function CommentsModal({ post, onClose }) {
  const { user, userId, isAuthed } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const listRef = useRef(null);
  const close = useCallback(() => onClose(), [onClose]);

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const info = describePost(post);

  // Fetch this post's comments when the modal opens or the post changes
  useEffect(() => {
    let cancelled = false;
    api
      .comments(post._id)
      .then((data) => !cancelled && setComments(data.comments || []))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [post._id]);

  // Add a comment or send signed-out users to the login page
  const send = async (event) => {
    event.preventDefault();
    const value = text.trim();
    if (!value || sending) return;
    if (!isAuthed) {
      close();
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    setSending(true);
    try {
      const data = await api.addComment(post._id, value);
      setComments((current) => [data.comment, ...current]);
      setText("");
      listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast(err.message);
    } finally {
      setSending(false);
    }
  };

  // Remove the selected comment from the server and the displayed list
  const remove = async (commentId) => {
    try {
      await api.deleteComment(commentId);
      setComments((current) => current.filter((c) => c._id !== commentId));
    } catch (err) {
      toast(err.message);
    }
  };

  return (
    <Overlay onClose={close}>
      <section className="ig glass glass--strong" role="dialog" aria-modal="true" aria-label="Comments">
        <header className="ig__head">
          <h2>Comments</h2>
          <button type="button" className="icon-btn icon-btn--sm" onClick={close} aria-label="Close comments">
            <X size={15} aria-hidden="true" />
          </button>
        </header>

        {/* Show the post caption, request state, and current comments */}
        <div className="ig__list" ref={listRef}>
          {/* the post itself, like the caption on Instagram */}
          <div className="ig__row ig__row--caption">
            <Avatar name={info.authorName} src={info.authorImage} size={34} />
            <div className="ig__body">
              <p>
                <strong>{info.authorName}</strong> {info.isPulse ? info.text : info.title}
              </p>
              <span className="ig__meta">{info.ago}</span>
            </div>
          </div>

          {loading && <p className="ig__empty">Loading comments…</p>}
          {error && <p className="notice notice--error">{error}</p>}
          {!loading && !error && comments.length === 0 && (
            <div className="ig__empty">
              <strong>No comments yet.</strong>
              <span>Start the conversation.</span>
            </div>
          )}

          {comments.map((comment) => (
            <div key={comment._id} className="ig__row">
              <Avatar name={comment.author?.username || "?"} src={comment.author?.profileImage} size={34} />
              <div className="ig__body">
                <p>
                  <strong>{comment.author?.username || "unknown"}</strong> {comment.text}
                </p>
                <span className="ig__meta">{timeAgo(comment.createdAt)}</span>
              </div>
              {comment.author?._id === userId && (
                <button type="button" className="ig__delete" onClick={() => remove(comment._id)} aria-label="Delete comment">
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Let signed-in users submit a comment */}
        <form className="ig__form" onSubmit={send}>
          <Avatar name={user?.username || "?"} size={32} />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isAuthed ? "Add a comment…" : "Sign in to add a comment…"}
            aria-label="Add a comment"
            maxLength={500}
            autoFocus
          />
          <button type="submit" className="ig__post" disabled={sending || !text.trim()}>
            Post
          </button>
        </form>
      </section>
    </Overlay>
  );
}
