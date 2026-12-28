export const PULSE_MAX = 60;

export const CATEGORIES = [
  "Life & culture",
  "Creativity",
  "Travel",
  "Technology",
  "Wellness",
  "Food",
  "Other",
];

export const DEFAULT_CATEGORY = "Life & culture";

export const charCount = (text = "") => Array.from(text).length;
export const clampChars = (text = "", max = PULSE_MAX) => Array.from(text).slice(0, max).join("");

export const categorySlug = (name = "") => name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

export const initials = (name = "?") =>
  name
    .replace(/^@/, "")
    .split(/[\s_.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";

const toParagraphs = (content = "") =>
  content.replace(/\r\n/g, "\n").trim().split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

export function splitLegacyContent(content = "") {
  const text = content.replace(/\r\n/g, "\n").trim();
  if (!text) return { title: "Untitled story", paragraphs: [] };

  const blocks = toParagraphs(text);
  const first = blocks[0];
  if (first.length <= 100 && !first.includes("\n")) {
    return { title: first, paragraphs: blocks.slice(1) };
  }
  const words = text.split(/\s+/);
  return { title: words.slice(0, 8).join(" ") + (words.length > 8 ? "…" : ""), paragraphs: blocks };
}

export const readMinutes = (content = "") =>
  Math.max(1, Math.round(content.trim().split(/\s+/).filter(Boolean).length / 200));

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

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

export function describePost(post) {
  const isPulse = post.type === "pulse";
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

export const postTitle = (post) => describePost(post).title || post.content;

export function sortByDate(posts, newestFirst = true) {
  const sorted = [...posts].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  return newestFirst ? sorted.reverse() : sorted;
}
