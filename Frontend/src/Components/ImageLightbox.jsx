import { useEffect } from "react";
import { X } from "lucide-react";
import "../Style/imageLightbox.css";

function ImageLightbox({ src, alt, onClose }) {
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div className="image-lightbox-backdrop" onClick={onClose}>
            <section
                className="image-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label={alt || "Image preview"}
                onClick={(event) => event.stopPropagation()}
            >
                <button
                    className="image-lightbox-close"
                    type="button"
                    onClick={onClose}
                    aria-label="Close image preview"
                >
                    <X size={24} />
                </button>
                <img src={src} alt={alt} />
            </section>
        </div>
    );
}

export default ImageLightbox;
