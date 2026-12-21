<<<<<<< HEAD
// Maximum number of characters allowed in a Pulse post
=======
/*
 * Post helpers shared by every screen.
 *
 * A post is either
 *   - an ARTICLE: title + long story (+ optional picture), or
 *   - a PULSE: a quick memory of at most 60 characters (text only).
 *
 * Keep PULSE_MAX and CATEGORIES in sync with Backend/config/postRules.js
 */
>>>>>>> origin/main
export const PULSE_MAX = 60;

// Available categories for articles and Pulse posts
export const CATEGORIES = [
  "Life & culture",
  "Creativity",
  "Travel",
  "Technology",
  "Wellness",
  "Food",
  "Other",
];

// Default category assigned when no category is selected
export const DEFAULT_CATEGORY = "Life & culture";

<<<<<<< HEAD
// Count characters and restrict text to the specified character limit
=======
// Counts real characters (Telugu and emoji included).
>>>>>>> origin/main
export const charCount = (text = "") => Array.from(text).length;
export const clampChars = (text = "", max = PULSE_MAX) => Array.from(text).slice(0, max).join("");

// Convert category names into URL- and CSS-friendly slugs
export const categorySlug = (name = "") => name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

// Generate initials from a username or display name
export const initials = (name = "?") =>
  name
    .replace(/^@/, "")
    .split(/[\s_.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";

// Split article content into paragraphs using blank lines
const toParagraphs = (content = "") =>
  content.replace(/\r\n/g, "\n").trim().split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

<<<<<<< HEAD
// Extract a title and paragraphs from older posts 
=======
/* Older posts (before titles existed) kept the title as the first line of content. */
>>>>>>> origin/main
export function splitLegacyContent(content = "") {
  const text = content.replace(/\r\n/g, "\n").trim();
  if (!text) return { title: "Untitled story", paragraphs: [] };

  const blocks = toParagraphs(text);
  const first = blocks[0];

  // Treat the first short paragraph as the title when it fits the legacy format
  if (first.length <= 100 && !first.includes("\n")) {
    return { title: first, paragraphs: blocks.slice(1) };
  }
  const words = text.split(/\s+/);
  return { title: words.slice(0, 8).join(" ") + (words.length > 8 ? "…" : ""), paragraphs: blocks };
}

// Estimate reading time using an average reading speed of 200 words per minute
export const readMinutes = (content = "") =>
  Math.max(1, Math.round(content.trim().split(/\s+/).filter(Boolean).length / 200));

// Format a date into a short month-and-day representation
export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

<<<<<<< HEAD
// Convert a post timestamp into a relative time label
=======
/* "just now", "5m", "3h", "2d", "4w", then a date. */
>>>>>>> origin/main
export function timeAgo(value) {
  if (!value) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d`;
  if (days < 30) return `${Math.round(days / 7)}w`;
  return formatDate(value);
}

<<<<<<< HEAD
// Convert raw post data into a consistent structure for frontend components
=======
/* One normalised shape that every card and the reader use. */
>>>>>>> origin/main
export function describePost(post) {
  const isPulse = post.type === "pulse";
  // Support older articles that do not have a separate title field
  const legacy = !isPulse && !post.title ? splitLegacyContent(post.content) : null;

  const paragraphs = isPulse ? [post.content] : legacy ? legacy.paragraphs : toParagraphs(post.content);

  return {
    id: post._id,
    isPulse,
    title: isPulse ? "" : post.title || legacy.title,
    text: isPulse ? post.content : "",
    paragraphs,
    excerpt: paragraphs[0] || "",
    minutes: readMinutes(post.content),
    date: formatDate(post.createdAt),
    ago: timeAgo(post.createdAt),
    category: post.category || DEFAULT_CATEGORY,
    authorName: post.author?.username || "unknown",
    authorImage: post.author?.profileImage || "",
    imageUrl: post.imageUrl || "",
  };
}

// Return the formatted title, falling back to the post content when necessary  
export const postTitle = (post) => describePost(post).title || post.content;

// Sort posts by creation date without modifying the original array
export function sortByDate(posts, newestFirst = true) {
  const sorted = [...posts].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return newestFirst ? sorted.reverse() : sorted;
}
