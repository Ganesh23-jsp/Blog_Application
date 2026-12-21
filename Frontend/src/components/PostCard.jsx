import { ArrowUpRight } from "lucide-react";
import { useOpenPost } from "../hooks/useOpenPost";
import { describePost } from "../lib/posts";
import Avatar from "./Avatar";
import CategoryChip from "./CategoryChip";
import PostActions, { SaveButton } from "./PostActions";
import Scene from "./Scene";

/*
 * An article card.
 *   variant "row":  picture on the left (30% of the card) - Home, Explore, Saved
 *   variant "tile": picture on top, like the landing page cards - My Blogs
 *
 * single click  -> selects the card (glass highlight)
 * double click / Enter / "Read More" / a tap on touch screens -> opens the reader
 */
export default function PostCard({ post, variant = "row", authorName, extraActions }) {
  const open = useOpenPost();
  const data = describePost(post);
  const name = authorName || data.authorName;

  // Let card interactions open the post without intercepting nested controls
  const fromControl = (event) => Boolean(event.target.closest("button, a, input"));
  const onClick = (event) => {
    if (!fromControl(event) && window.matchMedia("(pointer: coarse)").matches) open(post._id);
  };
  const onDoubleClick = (event) => {
    if (!fromControl(event)) open(post._id);
  };
  const onKeyDown = (event) => {
    if (event.target === event.currentTarget && event.key === "Enter") open(post._id);
  };

  const readMore = (
    <button type="button" className="read-more" onClick={() => open(post._id)}>
      Read More <ArrowUpRight size={14} aria-hidden="true" />
    </button>
  );

  // Render a compact grid tile when the feed uses the tile layout
  if (variant === "tile") {
    return (
      <article className="tile glass" tabIndex={0} onClick={onClick} onDoubleClick={onDoubleClick} onKeyDown={onKeyDown} aria-label={data.title}>
        <div className="tile__media">
          {data.imageUrl ? <img src={data.imageUrl} alt="" loading="lazy" draggable="false" /> : <Scene kind="auto" seed={data.category} />}
        </div>
        <div className="tile__body">
          <p className="meta">
            <CategoryChip category={data.category} />
            <span>{data.minutes} min read</span>
          </p>
          <h2 className="tile__title">{data.title}</h2>
          {data.excerpt && <p className="tile__excerpt">{data.excerpt}</p>}
          <div className="tile__foot">
            <span className="byline">
              <Avatar name={name} src={data.authorImage} size={30} />
              <strong>{name}</strong>
            </span>
            {readMore}
          </div>
          <PostActions post={post}>{extraActions}</PostActions>
        </div>
      </article>
    );
  }

  return (
    <article className="post-card glass" tabIndex={0} onClick={onClick} onDoubleClick={onDoubleClick} onKeyDown={onKeyDown} aria-label={`${data.title}, by ${name}`}>
      {data.imageUrl && (
        <div className="post-card__media">
          <img src={data.imageUrl} alt="" loading="lazy" draggable="false" />
        </div>
      )}

      <div className="post-card__body">
        <div className="post-card__top">
          <p className="meta">
            <CategoryChip category={data.category} />
            <span>{data.minutes} min read</span>
            <span>{data.date}</span>
          </p>
          <SaveButton post={post} />
        </div>

        <h2 className="post-card__title">{data.title}</h2>
        {data.excerpt && <p className="post-card__excerpt">{data.excerpt}</p>}

        <div className="post-card__foot">
          <PostActions post={post}>{extraActions}</PostActions>
          <span className="byline">
            <Avatar name={name} src={data.authorImage} size={28} />
            <strong>{name}</strong>
          </span>
          {readMore}
        </div>
      </div>
    </article>
  );
}
