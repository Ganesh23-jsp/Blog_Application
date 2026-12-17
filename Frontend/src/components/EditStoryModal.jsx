import { ImagePlus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useObjectUrl } from "../hooks/useObjectUrl";
import { createPortal } from "react-dom";
import { api } from "../lib/api";
import { buildContent, splitContent } from "../lib/posts";

export default function EditStoryModal({ post, onClose, onSaved }) {
  const initial = useMemo(() => splitContent(post.content), [post.content]);
  const [title, setTitle] = useState(initial.title);
  const [story, setStory] = useState(initial.paragraphs.join("\n\n"));
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const preview = useObjectUrl(file);

  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("Give your story a title.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const form = new FormData();
      form.append("content", buildContent(title, story));
      if (file) form.append("image", file);
      const data = await api.updatePost(post._id, form);
      onSaved(data.post);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const shownImage = preview || post.imageUrl;

  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal modal--edit glass" onSubmit={submit} role="dialog" aria-modal="true" aria-label="Edit story">
        <header className="modal__head">
          <h2>Edit story</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <div className="field">
          <label htmlFor="edit-title">Title</label>
          <input id="edit-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="edit-story">Story</label>
          <textarea id="edit-story" className="input input--area" rows={8} value={story} onChange={(e) => setStory(e.target.value)} />
        </div>

        <div className="upload-row">
          <label className="icon-btn icon-btn--file" title="Replace picture">
            <ImagePlus size={16} aria-hidden="true" />
            <input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <span className="sr-only">Replace picture</span>
          </label>
          {shownImage && <img className="upload-row__thumb" src={shownImage} alt="Current story" />}
        </div>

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
    </div>,
    document.body
  );
}
