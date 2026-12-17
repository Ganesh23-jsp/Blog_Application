import { Send, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";
import { splitContent } from "../lib/posts";

export default function CommentsModal({ post, onClose }) {
  const { userId, isAuthed } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .comments(post._id)
      .then((data) => {
        if (!cancelled) setComments(data.comments || []);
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
  }, [post._id]);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    inputRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const send = async (event) => {
    event.preventDefault();
    const value = text.trim();
    if (!value || sending) return;
    if (!isAuthed) {
      onClose();
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    setSending(true);
    try {
      const data = await api.addComment(post._id, value);
      setComments((current) => [data.comment, ...current]);
      setText("");
    } catch (err) {
      toast(err.message);
    } finally {
      setSending(false);
    }
  };

  const remove = async (commentId) => {
    try {
      await api.deleteComment(commentId);
      setComments((current) => current.filter((c) => c._id !== commentId));
    } catch (err) {
      toast(err.message);
    }
  };

  const title = splitContent(post.content).title;

  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="modal modal--comments glass" role="dialog" aria-modal="true" aria-label={`Comments on ${title}`}>
        <header className="modal__head">
          <h2>Comments</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close comments">
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="comment-list">
          {loading && <p className="muted">Loading comments…</p>}
          {error && <p className="notice notice--error">{error}</p>}
          {!loading && !error && comments.length === 0 && <p className="muted">No comments yet. Say something kind.</p>}
          {comments.map((comment) => (
            <div key={comment._id} className="comment glass-soft">
              <div>
                <p className="comment__author">@{comment.author?.username || "unknown"}</p>
                <p className="comment__text">{comment.text}</p>
              </div>
              {comment.author?._id === userId && (
                <button type="button" className="icon-btn icon-btn--sm" onClick={() => remove(comment._id)} aria-label="Delete comment">
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>

        <form className="comment-form glass-soft" onSubmit={send}>
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isAuthed ? "Write a comment…" : "Sign in to write a comment…"}
            aria-label="Write a comment"
            maxLength={500}
          />
          <button type="submit" className="icon-btn" disabled={sending || !text.trim()} aria-label="Send comment">
            <Send size={15} aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>,
    document.body
  );
}
