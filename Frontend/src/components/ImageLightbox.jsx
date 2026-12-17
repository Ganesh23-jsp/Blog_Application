import { X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function ImageLightbox({ src, onClose }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="overlay overlay--dark" onClick={onClose}>
      <button type="button" className="icon-btn lightbox__close" onClick={onClose} aria-label="Close image">
        <X size={18} aria-hidden="true" />
      </button>
      <img className="lightbox__img" src={src} alt="Story illustration, enlarged" onClick={(e) => e.stopPropagation()} />
    </div>,
    document.body
  );
}
