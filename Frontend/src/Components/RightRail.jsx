import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useFeed } from "../context/FeedContext";
import { splitContent } from "../lib/posts";

/* "The Sunday note" + "Editor's shelf" (the two most-liked stories). */
export default function RightRail() {
  const { posts } = useFeed();
  const shelf = [...posts].sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0)).slice(0, 2);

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
          Read a little
          <br />
          slower.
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
                <Link to={`/article/${post._id}`}>{splitContent(post.content).title}</Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <p className="rail-foot">BLOGO / VOL. 01</p>
    </aside>
  );
}
