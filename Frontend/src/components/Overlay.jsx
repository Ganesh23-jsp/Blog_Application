import { useEffect } from "react";
import { createPortal } from "react-dom";

// Only the top-most overlay reacts to Escape (e.g. comments opened over a story).
const stack = [];

export default function Overlay({ onClose, dark = false, children }) {
  useEffect(() => {
    // Only the topmost overlay responds to Escape when overlays are nested
    const token = {};
    stack.push(token);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event) => {
      if (event.key === "Escape" && stack[stack.length - 1] === token) onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      stack.splice(stack.indexOf(token), 1);
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Portal overlays to the document body so they sit above page content
  return createPortal(
    <div className={`overlay${dark ? " overlay--dark" : ""}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {children}
    </div>,
    document.body
  );
}
