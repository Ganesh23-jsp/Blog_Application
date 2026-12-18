import { useEffect } from "react";
import { createPortal } from "react-dom";

// Only the top-most overlay reacts to Escape (e.g. comments opened over a story).
const stack = [];

export default function Overlay({ onClose, dark = false, children }) {
  useEffect(() => {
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

  return createPortal(
    <div className={`overlay${dark ? " overlay--dark" : ""}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {children}
    </div>,
    document.body
  );
}
