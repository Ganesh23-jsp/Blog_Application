import { X } from "lucide-react";
import Overlay from "./Overlay";

export default function ImageLightbox({ src, onClose }) {
  return (
    // Keep image clicks from bubbling to the overlay's close handler
    <Overlay onClose={onClose} dark>
      <button type="button" className="icon-btn lightbox__close" onClick={onClose} aria-label="Close image">
        <X size={18} aria-hidden="true" />
      </button>
      <img className="lightbox__img" src={src} alt="Story illustration, enlarged" onClick={(e) => e.stopPropagation()} />
    </Overlay>
  );
}
