import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearToken, getToken, getUserIdFromToken, setToken } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const sync = () => setTokenState(getToken());
    window.addEventListener("auth-change", sync);
    return () => window.removeEventListener("auth-change", sync);
  }, []);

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
