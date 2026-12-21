import { createContext, useCallback, useContext, useRef, useState } from "react";
import { createPortal } from "react-dom";

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [message, setMessage] = useState("");
  const timer = useRef(0);

  // Show the latest message and automatically dismiss it after a short delay
  const push = useCallback((text) => {
    setMessage(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 2800);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      {/* Render notifications above the application content */}
      {message &&
        createPortal(
          <div className="toast" role="status">
            {message}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}

// Provide a reusable hook for displaying toast notifications
export const useToast = () => useContext(ToastContext);
