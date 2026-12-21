import { ArrowUpDown } from "lucide-react";

/* Eyebrow + serif title. `accent` is the purple italic part of the title. */
export default function PageHeader({ eyebrow, title, accent, subtitle, newestFirst, onToggleSort, children }) {
  return (
    // Render a consistent page title with optional sorting and custom content
    <header className="page-heading">
      <div className="page-heading__row">
        <p className="eyebrow">{eyebrow}</p>
        {onToggleSort && (
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleSort}
            aria-label={newestFirst ? "Showing newest first. Show oldest first." : "Showing oldest first. Show newest first."}
            title={newestFirst ? "Newest first" : "Oldest first"}
          >
            <ArrowUpDown size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      <h1>
        {title} {accent && <em>{accent}</em>}
      </h1>
      {subtitle && <p className="page-heading__sub">{subtitle}</p>}
      {children}
    </header>
  );
}
