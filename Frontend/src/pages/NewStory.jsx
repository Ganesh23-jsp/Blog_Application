import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import { useFeed } from "../context/FeedContext";
import { useObjectUrl } from "../hooks/useObjectUrl";
import { api } from "../lib/api";
import { buildContent } from "../lib/posts";

export default function NewStory() {
  const navigate = useNavigate();
  const { reload } = useFeed();
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);

  const preview = useObjectUrl(file);

  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim()) return setError("Give your story a title.");
    if (!story.trim() && !file) return setError("Write something, or add a picture, before publishing.");

    setPublishing(true);
    setError("");
    try {
      const form = new FormData();
      form.append("content", buildContent(title, story));
      if (file) form.append("image", file);
      await api.createPost(form);
      reload();
      navigate("/myblogs");
    } catch (err) {
      setError(err.message);
      setPublishing(false);
    }
  };

  return (
    <AppShell>
      <PageHeader eyebrow="Workspace / Compose" title="Write something." subtitle="A blank page is a good place to begin." />

      <form className="card glass form-card" onSubmit={submit}>
        <div className="field">
          <label htmlFor="story-title">Title</label>
          <input id="story-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give your story a title" maxLength={100} />
        </div>

        <div className="field">
          <label htmlFor="story-body">Story</label>
          <textarea id="story-body" className="input input--area" rows={9} value={story} onChange={(e) => setStory(e.target.value)} placeholder="Start writing here…" />
          <p className="hint">Leave a blank line between paragraphs.</p>
        </div>

        {preview && (
          <div className="preview">
            <img src={preview} alt="Chosen picture preview" />
            <button type="button" className="icon-btn" onClick={() => setFile(null)} aria-label="Remove picture">
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        )}

        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        <div className="form-card__footer">
          <label className="icon-btn icon-btn--file" title="Add a picture">
            <ImagePlus size={17} aria-hidden="true" />
            <input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <span className="sr-only">Add a picture</span>
          </label>
          <button type="submit" className="btn btn--primary" disabled={publishing}>
            {publishing ? "Publishing…" : "Publish Blog"}
          </button>
        </div>
      </form>
    </AppShell>
  );
}
