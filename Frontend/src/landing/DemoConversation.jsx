import { ArrowRight, Bookmark, Heart, MessageCircle } from "lucide-react";
import { useState } from "react";
import Avatar from "../components/Avatar";
import { DEMO } from "./content";

/* A try-it-yourself preview. Nothing is saved: it resets when the page reloads. */
export default function DemoConversation() {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [comments, setComments] = useState(DEMO.comments);
  const [text, setText] = useState("");

  const add = (event) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    setComments((current) => [...current, { id: Date.now(), name: "You", text: value }]);
    setText("");
  };

  return (
    <div className="convo">
      <div className="convo__card">
        <div className="convo__head">
          <p className="kicker kicker--plain">The conversation</p>
          <h3>{DEMO.title}</h3>
          <div className="convo__stats">
            <button type="button" className={liked ? "is-on" : ""} onClick={() => setLiked((v) => !v)} aria-pressed={liked}>
              <Heart size={15} fill={liked ? "currentColor" : "none"} aria-hidden="true" /> {DEMO.likes + (liked ? 1 : 0)}
            </button>
            <span>
              <MessageCircle size={15} aria-hidden="true" /> {comments.length} comments
            </span>
            <button type="button" className={saved ? "is-on" : ""} onClick={() => setSaved((v) => !v)} aria-pressed={saved}>
              <Bookmark size={15} fill={saved ? "currentColor" : "none"} aria-hidden="true" /> {saved ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        <div className="convo__list">
          {comments.map((comment) => (
            <div key={comment.id} className={`convo__comment${comment.reply ? " convo__comment--reply" : ""}`}>
              <Avatar name={comment.name} size={comment.reply ? 30 : 34} />
              <div>
                <p className="convo__name">
                  {comment.name}
                  {comment.author && <span className="convo__badge">Author</span>}
                </p>
                <p>{comment.text}</p>
              </div>
            </div>
          ))}
        </div>

        <form className="convo__form" onSubmit={add}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Join the conversation…" aria-label="Join the conversation" maxLength={200} />
          <button type="submit" className="btn btn--blue btn--square" aria-label="Send">
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
