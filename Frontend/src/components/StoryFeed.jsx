import { Link } from "react-router-dom";
import { renderPost } from "./renderPost";

/* Loading skeletons, errors, empty states, then the cards.
   layout "list" = one column, "grid" = responsive card grid. */
export default function StoryFeed({ posts, loading, error, empty, layout = "list", renderCard, hint = true }) {
  // Render placeholders while loading so the feed keeps its layout
  if (loading) {
    return (
      <div className={layout === "grid" ? "card-grid" : "story-list"} aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton glass" aria-hidden="true" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p className="notice notice--error" role="alert">
        {error}
      </p>
    );
  }

  // Show a helpful empty state when the selected feed has no posts
  if (posts.length === 0) {
    return (
      <div className="empty glass">
        <h2>{empty.title}</h2>
        <p>{empty.text}</p>
        {empty.to && (
          <Link className="btn btn--primary" to={empty.to}>
            {empty.action}
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      {hint && (
        <p className="read-hint">
          <span className="read-hint__fine">Double-click a card to read it in full.</span>
          <span className="read-hint__coarse">Tap a card to read it in full.</span>
        </p>
      )}
      <div className={layout === "grid" ? "card-grid" : "story-list"}>
        {posts.map((post) => (renderCard ? renderCard(post) : renderPost(post)))}
      </div>
    </>
  );
}
