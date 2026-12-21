import { ImagePlus, X, Zap } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import PageHeader from "../components/PageHeader";
import { useFeed } from "../context/FeedContext";
import { useObjectUrl } from "../hooks/useObjectUrl";
import { api } from "../lib/api";
import { CATEGORIES, DEFAULT_CATEGORY, PULSE_MAX, categorySlug, charCount, clampChars } from "../lib/posts";

export default function NewStory() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { reload } = useFeed();

  // Select the initial publishing mode from the URL query parameter
  const [isPulse, setIsPulse] = useState(params.get("type") === "pulse");

  // Store article content, Pulse text, category, and image selection
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [pulse, setPulse] = useState("");
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [file, setFile] = useState(null);

  // Generate a temporary preview URL for the selected image
  const preview = useObjectUrl(file);
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);

  // Calculate the current Pulse character count
  const used = charCount(pulse);

  // Validate the content and publish the selected post type
  const submit = async (event) => {
    event.preventDefault();

    if (isPulse) {
      if (!pulse.trim()) return setError("Write your moment first.");
    } else {
      if (!title.trim()) return setError("Give your story a title.");
      if (!story.trim() && !file) return setError("Write something, or add a picture, before publishing.");
    }

    setPublishing(true);
    setError("");
    try {
      // Prepare multipart form data to support both text and image uploads
      const form = new FormData();
      form.append("type", isPulse ? "pulse" : "article");
      form.append("category", category);
      form.append("content", isPulse ? pulse.trim() : story);

      // Include article-specific fields and the optional image
      if (!isPulse) {
        form.append("title", title);
        if (file) form.append("image", file);
      }
      await api.createPost(form);

      // Refresh the shared feed and open My Blogs tab
      reload();
      navigate("/myblogs", { state: { tab: isPulse ? "pulse" : "article" } });
    } catch (err) {
      setError(err.message);
      setPublishing(false);
    }
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Workspace / Compose"
        title={isPulse ? "Keep a" : "Write"}
        accent={isPulse ? "moment." : "something."}
        subtitle={isPulse ? "A quick memory in under 60 characters." : "A blank page is a good place to begin."}
      />

      <form className="card glass form-card" onSubmit={submit}>
        {/* the toggle: article (long) or Pulse (quick memory) */}
        <div className="mode-row">
          <span className="mode-row__icon">
            <Zap size={17} aria-hidden="true" />
          </span>
          <div className="mode-row__text">
            <strong id="mode-label">Pulse</strong>
            <span>A quick memory, text only, up to {PULSE_MAX} characters.</span>
          </div>
          {/* Switch between article and short Pulse */}
          <button type="button" role="switch" aria-checked={isPulse} aria-labelledby="mode-label" className={`ios-switch${isPulse ? " is-on" : ""}`} onClick={() => setIsPulse((v) => !v)}>
            <span className="ios-switch__knob" />
          </button>
        </div>

        {isPulse ? (
          // Display the short-text editor when Pulse mode is enabled
          <div className="field">
            <label htmlFor="pulse-text">Your moment</label>
            <textarea
              id="pulse-text"
              className="input input--area input--pulse"
              rows={3}
              value={pulse}
              onChange={(e) => setPulse(clampChars(e.target.value))}
              placeholder="Tea tastes better in the rain…"
              autoFocus
            />

            {/* Show the character count and indicate when the limit is reached */}
            <p className={`hint hint--counter${used >= PULSE_MAX ? " hint--limit" : ""}`} aria-live="polite">
              {used}/{PULSE_MAX}
            </p>
          </div>
        ) : (
          // Display the title and content fields when article mode is enabled
          <>
            <div className="field">
              <label htmlFor="story-title">Title</label>
              <input id="story-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give your story a title" maxLength={150} />
            </div>
            <div className="field">
              <label htmlFor="story-body">Story</label>
              <textarea id="story-body" className="input input--area" rows={9} value={story} onChange={(e) => setStory(e.target.value)} placeholder="Start writing here…" />
              <p className="hint">Leave a blank line between paragraphs.</p>
            </div>
          </>
        )}

        {/* Allow users to assign a category to their post */}
        <div className="field">
          <span className="field__label">Category</span>
          <div className="filters" role="radiogroup" aria-label="Category">
            {CATEGORIES.map((name) => (
              <button key={name} type="button" role="radio" aria-checked={category === name} className={`filter chip--${categorySlug(name)}${category === name ? " is-on" : ""}`} onClick={() => setCategory(name)}>
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* Preview the selected image and allow users to remove it */}
        {!isPulse && preview && (
          <div className="preview">
            <img src={preview} alt="Chosen picture preview" />
            <button type="button" className="icon-btn" onClick={() => setFile(null)} aria-label="Remove picture">
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Display validation or API errors */}
        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}

        <div className="form-card__footer">
          {isPulse ? (
            <span className="hint">No title or picture needed.</span>
          ) : (
            // Allow users to select an image for the article
            <label className="icon-btn icon-btn--file" title="Add a picture">
              <ImagePlus size={17} aria-hidden="true" />
              <input type="file" accept="image/*" hidden onChange={(e) => setFile(e.target.files?.[0] || null)} />
              <span className="sr-only">Add a picture</span>
            </label>
          )}

          {/* Prevent duplicate publishing requests in submission processing */}
          <button type="submit" className="btn btn--primary" disabled={publishing}>
            {publishing ? "Publishing…" : isPulse ? "Share Pulse" : "Publish Blog"}
          </button>
        </div>
      </form>
    </AppShell>
  );
}
