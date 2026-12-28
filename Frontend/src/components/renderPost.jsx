import PostCard from "./PostCard";
import PulseCard from "./PulseCard";

export function renderPost(post, props = {}) {
  return post.type === "pulse" ? (
    <PulseCard key={post._id} post={post} {...props} />
  ) : (
    <PostCard key={post._id} post={post} {...props} />
  );
}
