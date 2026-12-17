/*
 * The backend Post model has only `content`, `imageUrl` and `likesCount`
 * (no separate title). Blogo stores the story title as the FIRST LINE of
 * `content`, followed by a blank line and the story text:
 *
 *     The good light
 *
 *     For a few minutes each evening...
 *
 * These helpers build and read that format, so no backend change is needed.
 */

export function buildContent(title, story) {
  const cleanTitle = title.trim();
  const cleanStory = story.trim();
  return cleanStory ? `${cleanTitle}\n\n${cleanStory}` : cleanTitle;
}

export function splitContent(content = "") {
  const text = content.replace(/\r\n/g, "\n").trim();
  if (!text) return { title: "Untitled story", paragraphs: [] };

  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const first = blocks[0];

  // A short single-line first block is the title.
  if (first.length <= 100 && !first.includes("\n")) {
    return { title: first, paragraphs: blocks.slice(1) };
  }

  // Older posts written without a title: use the first words as the title.
  const words = text.split(/\s+/);
  const title = words.slice(0, 8).join(" ") + (words.length > 8 ? "…" : "");
  return { title, paragraphs: blocks };
}

export function readMinutes(content = "") {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function describePost(post) {
  const { title, paragraphs } = splitContent(post.content);
  return {
    title,
    paragraphs,
    excerpt: paragraphs[0] || "",
    minutes: readMinutes(post.content),
    date: formatDate(post.createdAt),
  };
}

export function sortByDate(posts, newestFirst = true) {
  const sorted = [...posts].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return newestFirst ? sorted.reverse() : sorted;
}
