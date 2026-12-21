import { initials } from "../lib/posts";

const TONES = [
  ["#dbe7ff", "#2748b8"],
  ["#ede7fd", "#6240b5"],
  ["#dff3e8", "#1f7a4d"],
  ["#fde3ec", "#b02a5c"],
  ["#fdefd6", "#9a5b0a"],
  ["#dcf2f9", "#146e8c"],
];

const hash = (text) => Array.from(text).reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) >>> 0, 7);

/* Round avatar: the profile picture if there is one, otherwise coloured initials. */
export default function Avatar({ name = "?", src = "", size = 32 }) {
  // Use a stable color for each name and show initials when no image is available
  const [bg, fg] = TONES[hash(name) % TONES.length];
  const style = { width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.38)) };

  if (src) return <img className="avatar" style={style} src={src} alt="" />;
  return (
    <span className="avatar" style={{ ...style, background: bg, color: fg }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
