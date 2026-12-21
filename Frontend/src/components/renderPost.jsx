import PostCard from "./PostCard";
import PulseCard from "./PulseCard";

/* Picks the right card for a post: Pulse cards for pulses, article cards otherwise. */
export function renderPost(post, props = {}) {
  // Choose the card component based on the post's type
  return post.type === "pulse" ? (
    <PulseCard key={post._id} post={post} {...props} />
  ) : (
    <PostCard key={post._id} post={post} {...props} />
  );
}
