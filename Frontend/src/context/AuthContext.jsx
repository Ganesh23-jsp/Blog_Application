/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearToken, getToken, getUserIdFromToken, setToken } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [profile, setProfile] = useState(null);

  // Keep React in sync whenever the token is set or cleared anywhere.
  useEffect(() => {
    const sync = () => setTokenState(getToken());
    window.addEventListener("auth-change", sync);
    return () => window.removeEventListener("auth-change", sync);
  }, []);

  // Load "who am I" (username, email) whenever a token exists.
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

  const signIn = useCallback((newToken) => setToken(newToken), []);
  const signOut = useCallback(() => clearToken(), []);
  // Lets the Edit profile page refresh the name shown in the sidebar.
  const updateUser = useCallback((nextUser) => setProfile(nextUser), []);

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

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
