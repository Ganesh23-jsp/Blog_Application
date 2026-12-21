import { ImagePlus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useObjectUrl } from "../hooks/useObjectUrl";
import { api } from "../lib/api";
import { CATEGORIES, PULSE_MAX, charCount, clampChars, describePost } from "../lib/posts";
import Overlay from "./Overlay";

/* Edit an article (title, story, category, picture) or a Pulse (text, category). */
export default function EditStoryModal({ post, onClose, onSaved }) {
  // Reuse the shared post description to initialize either story or Pulse fields
  const info = useMemo(() => describePost(post), [post]);
  const isPulse = info.isPulse;

  const [title, setTitle] = useState(info.title);
  const [story, setStory] = useState(isPulse ? info.text : info.paragraphs.join("\n\n"));
  const [category, setCategory] = useState(info.category);
  const [file, setFile] = useState(null);
  const preview = useObjectUrl(file);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Validate and send the edited content and any replacement image
  const submit = async (event) => {
    event.preventDefault();
    if (isPulse ? !story.trim() : !title.trim()) {
      setError(isPulse ? "Write something first." : "Give your story a title.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const form = new FormData();
      form.append("content", story);
      form.append("category", category);
      if (!isPulse) form.append("title", title);
      if (file) form.append("image", file);
      const data = await api.updatePost(post._id, form);
      onSaved(data.post);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const shownImage = preview || post.imageUrl;

  return (
    // Present editable fields in an overlay without leaving the current page
    <Overlay onClose={onClose}>
      <form className="modal modal--edit glass glass--strong" onSubmit={submit} role="dialog" aria-modal="true" aria-label="Edit">
        <header className="modal__head">
          <h2>{isPulse ? "Edit Pulse" : "Edit story"}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        {!isPulse && (
          <div className="field">
            <label htmlFor="edit-title">Title</label>
            <input id="edit-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={150} />
          </div>
        )}

        <div className="field">
          <label htmlFor="edit-story">{isPulse ? "Your Pulse" : "Story"}</label>
          <textarea
            id="edit-story"
            className="input input--area"
            rows={isPulse ? 3 : 8}
            value={story}
            onChange={(e) => setStory(isPulse ? clampChars(e.target.value) : e.target.value)}
          />
          {isPulse && (
            <p className={`hint${charCount(story) >= PULSE_MAX ? " hint--limit" : ""}`}>
              {charCount(story)}/{PULSE_MAX}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="edit-category">Category</label>
          <select id="edit-category" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </div>

        {!isPulse && (
          <div className="upload-row">
            <label className="icon-btn icon-btn--file" title="Replace picture">
              <ImagePlus size={16} aria-hidden="true" />
              <input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
              <span className="sr-only">Replace picture</span>
            </label>
            {shownImage && <img className="upload-row__thumb" src={shownImage} alt="Current story" />}
          </div>
        )}

        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        <div className="modal__buttons">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </Overlay>
  );
}
