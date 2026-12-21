import { BookOpen } from "lucide-react";

export default function Logo({ size = "md", tag }) {
  return (
    // Keep the wordmark, icon, and optional tag together as a reusable brand mark
    <div className={`logo logo--${size}`}>
      <span className="logo__mark" aria-hidden="true">
        <BookOpen size={size === "lg" ? 20 : 17} strokeWidth={2.1} />
      </span>
      <span className="logo__word">Blogo</span>
      {tag && <span className="logo__tag">{tag}</span>}
    </div>
  );
}
