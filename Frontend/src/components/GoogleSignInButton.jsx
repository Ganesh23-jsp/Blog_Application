// "Sign in with Google" button, used on the Login and Register pages.
// Flow: Google's popup returns an ID token -> we send it to our backend ->
// the backend verifies it and returns our own login token.
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

// Public Client ID from .env. It must match GOOGLE_CLIENT_ID in the backend.
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT_URL = "https://accounts.google.com/gsi/client";

// Kept outside the component so the script loads and initializes only once.
let scriptPromise;
let initialized = false;
let handleCredential = () => {};

// Adds Google's script to the page. The promise finishes when it is ready.
function loadGoogleScript() {
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        // Forget the failed attempt so a later visit can try again.
        scriptPromise = undefined;
        script.remove();
        reject(new Error("Couldn't load Google sign-in."));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

export default function GoogleSignInButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const boxRef = useRef(null); // Google draws its button inside this element.
  const [error, setError] = useState("");

  // Tell the shared handler what to do when Google returns a token.
  useEffect(() => {
    handleCredential = async ({ credential }) => {
      setError("");
      try {
        const data = await api.googleLogin(credential);
        signIn(data.token);
        // Go back to the page the user wanted, or to Home.
        navigate(location.state?.from || "/home", { replace: true });
      } catch (err) {
        setError(err.message);
      }
    };
  }, [navigate, location.state, signIn]);

  // Load Google's script and draw the button when the page opens.
  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let cancelled = false; // true once the user has left the page

    loadGoogleScript()
      .then(() => {
        if (cancelled || !boxRef.current) return;
        const google = window.google.accounts.id;

        if (!initialized) {
          google.initialize({
            client_id: CLIENT_ID,
            callback: (response) => handleCredential(response),
          });
          initialized = true;
        }

        google.renderButton(boxRef.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "signin_with",
          // Google allows a width of at most 400 pixels.
          width: Math.min(boxRef.current.offsetWidth, 400),
        });
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Without a Client ID, show nothing instead of a broken button.
  if (!CLIENT_ID) return null;

  return (
    <div className="google-signin">
      <span className="google-signin__divider">or</span>
      <div ref={boxRef} className="google-signin__button" />
      {error && (
        <p className="notice notice--error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
