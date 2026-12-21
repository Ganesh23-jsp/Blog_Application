import { ArrowRight, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { useFeed } from "../context/FeedContext";
import { describePost } from "../lib/posts";

/* "The Sunday note", "Editor's shelf" (most-liked articles) and a Pulse prompt. */
export default function RightRail() {
  const { posts } = useFeed();
  // Feature the two most-liked stories, excluding short Pulse posts
  const shelf = posts
    .filter((post) => post.type !== "pulse")
    .sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
    .slice(0, 2);

  return (
    <aside className="rail" aria-label="Highlights">
      <section className="rail-card glass">
        <p className="eyebrow">The Sunday note</p>
        <div className="note-art" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <h2 className="rail-card__title">
          Read a little <em>slower.</em>
        </h2>
        <p className="rail-card__text">A handpicked note on paying attention to the everyday.</p>
        <Link className="rail-card__link" to="/explore">
          Read the note <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>

      <section className="rail-card glass">
        <p className="eyebrow">Editor&apos;s shelf</p>
        {shelf.length === 0 ? (
          <p className="rail-card__text">Stories worth a second read will gather here.</p>
        ) : (
          <ol className="shelf">
            {shelf.map((post, index) => (
              <li key={post._id}>
                <span className="shelf__num">{String(index + 1).padStart(2, "0")}</span>
                <Link to={`/article/${post._id}`}>{describePost(post).title}</Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="rail-card rail-card--pulse glass">
        <span className="rail-card__bolt">
          <Zap size={16} aria-hidden="true" />
        </span>
        <h2 className="rail-card__small">Have a moment to keep?</h2>
        <p className="rail-card__text">Capture it as a Pulse, in under 60 characters.</p>
        <Link className="rail-card__link" to="/newstory?type=pulse">
          Share a Pulse <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>

      <p className="rail-foot">BLOGO / VOL. 01</p>
    </aside>
  );
}
