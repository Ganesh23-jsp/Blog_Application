import { useOpenPost } from "../hooks/useOpenPost";
import { describePost } from "../lib/posts";
import Avatar from "./Avatar";
import CategoryChip from "./CategoryChip";
import PostActions, { SaveButton } from "./PostActions";

/* A Pulse: a quick memory (under 60 characters) shown as a small quote card. */
export default function PulseCard({ post, authorName, extraActions }) {
  const open = useOpenPost();
  const data = describePost(post);
  const name = authorName || data.authorName;

  // Open the Pulse from the card while allowing its buttons and links to work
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

  return (
    <article className="pulse-card glass" tabIndex={0} onClick={onClick} onDoubleClick={onDoubleClick} onKeyDown={onKeyDown} aria-label={`Pulse by ${name}: ${data.text}`}>
      <div className="pulse-card__top">
        <p className="meta">
          <CategoryChip category={data.category} />
          <span>{data.ago}</span>
        </p>
        <SaveButton post={post} />
      </div>

      <p className="pulse-card__text">{data.text}</p>

      <div className="pulse-card__foot">
        <span className="byline">
          <Avatar name={name} src={data.authorImage} size={28} />
          <strong>{name}</strong>
        </span>
        <PostActions post={post}>{extraActions}</PostActions>
      </div>
    </article>
  );
}
