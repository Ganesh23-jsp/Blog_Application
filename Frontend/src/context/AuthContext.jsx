import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearToken, getToken, getUserIdFromToken, setToken } from "../lib/api";

// Create a shared context for application authentication data
const AuthContext = createContext(null);

// Manage authentication state and provide it to the application
export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [profile, setProfile] = useState(null);

  // Synchronize authentication state when the stored token changes
  useEffect(() => {
    const sync = () => setTokenState(getToken());

    window.addEventListener("auth-change", sync);
    return () => window.removeEventListener("auth-change", sync);
  }, []);

  // Fetch the authenticated user's profile whenever the token changes
  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    api
      .profile()
      .then((data) => {
        if (!cancelled) setProfile(data.user);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Update the stored authentication token after successful login
  const signIn = useCallback((newToken) => setToken(newToken), []);

  // Clear the authentication token when the user logs out
  const signOut = useCallback(() => clearToken(), []);

  // Update the user profile after successful profile changes
  const updateUser = useCallback((nextUser) => setProfile(nextUser), []);

  // Memoize authentication values to avoid unnecessary context updates
  const value = useMemo(
    () => ({
      token,
      user: token ? profile : null,
      userId: getUserIdFromToken(token),
      isAuthed: Boolean(token),
      isAdmin: Boolean(token && profile?.role === "admin"),
      profileReady: !token || Boolean(profile),
      signIn,
      signOut,
      updateUser,
    }),
    [token, profile, signIn, signOut, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Provide a reusable hook for accessing authentication context
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}