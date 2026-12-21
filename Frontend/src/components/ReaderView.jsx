import { X } from "lucide-react";
import Avatar from "./Avatar";
import CategoryChip from "./CategoryChip";

/*
 * The reading card that opens on double-click / "Read More"
 * (same look as the modal in the landing page design).
 *
 * `data`   -> the object from describePost()
 * `media`  -> the picture (an <img> or an illustration)
 * `children` -> the actions row
 *
 * The picture sits BELOW the text. To put it on top instead, open
 * styles/reader.css and change `.reader__figure { order: 1 }` to `order: -1`.
 */
export default function ReaderView({ data, media, onClose, children }) {
  return (
    // Share one reading layout for full stories and short Pulse posts
    <section className="reader glass glass--strong" role="dialog" aria-modal="true" aria-label={data.title || "Pulse"}>
      <button type="button" className="reader__close" onClick={onClose} aria-label="Close">
        <X size={18} aria-hidden="true" />
      </button>

      <div className="reader__scroll">
        <p className="reader__meta">
          <CategoryChip category={data.category} />
          <span>{data.isPulse ? `Pulse · ${data.date}` : `${data.minutes} min read · ${data.date}`}</span>
        </p>

        {data.isPulse ? (
          <blockquote className="reader__pulse">{data.text}</blockquote>
        ) : (
          <h2 className="reader__title">{data.title}</h2>
        )}

        <div className="reader__author">
          <Avatar name={data.authorName} src={data.authorImage} size={36} />
          <strong>{data.authorName}</strong>
        </div>

        {!data.isPulse && (
          <div className="reader__text">
            {data.paragraphs.map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>
        )}

        {media && <figure className="reader__figure">{media}</figure>}

        {children && <div className="reader__foot">{children}</div>}
      </div>
    </section>
  );
}
