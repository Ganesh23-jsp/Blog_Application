import { Link } from "react-router-dom";
import PostCard from "./PostCard";

/* Handles loading skeletons, errors and empty states, then lists the cards. */
export default function StoryFeed({ posts, loading, error, empty, renderCard }) {
  if (loading) {
    return (
      <div className="story-list" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="post-card post-card--skeleton glass" aria-hidden="true" />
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
      <p className="read-hint">
        <span className="read-hint__fine">Double-click a story to read it in full.</span>
        <span className="read-hint__coarse">Tap a story to read it in full.</span>
      </p>
      <div className="story-list">
        {posts.map((post) => (renderCard ? renderCard(post) : <PostCard key={post._id} post={post} />))}
      </div>
    </>
  );
}
