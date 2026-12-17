import { BookOpen } from "lucide-react";

export default function Logo({ size = "md" }) {
  return (
    <div className={`logo logo--${size}`}>
      <span className="logo__mark" aria-hidden="true">
        <BookOpen size={size === "lg" ? 20 : 17} strokeWidth={2} />
      </span>
      <span className="logo__word">Blogo</span>
    </div>
  );
}
