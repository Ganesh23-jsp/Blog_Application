import { apiUrl } from "../config/api";

/* ------------------------------------------------------------------ */
/* Token helpers (the token lives in sessionStorage, same as before)   */
/* ------------------------------------------------------------------ */
const TOKEN_KEY = "token";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);

export function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
  window.dispatchEvent(new Event("auth-change"));
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event("auth-change"));
}

// The JWT payload is { userId, iat, exp }. We only read it to know "who am I".
export function getUserIdFromToken(token) {
  if (!token) return "";
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(window.atob(payload)).userId || "";
  } catch {
    return "";
  }
}

/* ------------------------------------------------------------------ */
/* One fetch wrapper for every request                                 */
/* ------------------------------------------------------------------ */
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/**
 * auth: "required" -> must be signed in (Authorization header is sent)
 *       "optional" -> header is sent when signed in (e.g. GET /api/posts)
 *       "none"     -> never sends a token (login, register, OTP...)
 */
async function request(path, { method = "GET", body, form, auth = "optional" } = {}) {
  const token = getToken();

  if (auth === "required" && !token) {
    throw new ApiError("Sign in to continue.", 401);
  }

  const headers = {};
  if (token && auth !== "none") headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.");
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && token && auth !== "none") {
    // Expired or invalid token: sign the person out, and for public pages
    // (like the feed) quietly retry as a guest.
    clearToken();
    if (auth === "optional") return request(path, { method, body, form, auth: "none" });
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (!response.ok) {
    throw new ApiError(data.message || "Something went wrong. Please try again.", response.status);
  }
  return data;
}

/* ------------------------------------------------------------------ */
/* Every endpoint of the Express backend, in one place                 */
/* ------------------------------------------------------------------ */
export const api = {
  // /api/auth
  login: (identifier, password) =>
    request("/api/auth/login", { method: "POST", body: { identifier, password }, auth: "none" }),
  register: (username, email, password) =>
    request("/api/auth/register", { method: "POST", body: { username, email, password }, auth: "none" }),
  forgotPassword: (email) =>
    request("/api/auth/forgot-password", { method: "POST", body: { email }, auth: "none" }),
  verifyOtp: (email, otp) =>
    request("/api/auth/verify-otp", { method: "POST", body: { email, otp }, auth: "none" }),
  resetPassword: (resetToken, newPassword, confirmPassword) =>
    request("/api/auth/reset-password", {
      method: "POST",
      body: { resetToken, newPassword, confirmPassword },
      auth: "none",
    }),

  // /api/users
  profile: () => request("/api/users/profile", { auth: "required" }),
  updateProfile: (username) =>
    request("/api/users/profile", { method: "PUT", body: { username }, auth: "required" }),
  changePassword: (currentPassword, newPassword, confirmPassword) =>
    request("/api/users/change-password", {
      method: "PUT",
      body: { currentPassword, newPassword, confirmPassword },
      auth: "required",
    }),

  // /api/posts
  posts: () => request("/api/posts"),
  post: (id) => request(`/api/posts/${id}`, { auth: "none" }),
  myPosts: () => request("/api/posts/my-posts", { auth: "required" }),
  createPost: (form) => request("/api/posts", { method: "POST", form, auth: "required" }),
  updatePost: (id, form) => request(`/api/posts/${id}`, { method: "PUT", form, auth: "required" }),
  deletePost: (id) => request(`/api/posts/${id}`, { method: "DELETE", auth: "required" }),
  likePost: (id) => request(`/api/posts/${id}/like`, { method: "PUT", auth: "required" }),
  unlikePost: (id) => request(`/api/posts/${id}/like`, { method: "DELETE", auth: "required" }),
  viewPost: (id) => request(`/api/posts/${id}/view`, { method: "POST", auth: "none" }),

  // /api/comments
  comments: (postId) => request(`/api/comments/${postId}`, { auth: "none" }),
  addComment: (postId, text) =>
    request(`/api/comments/${postId}`, { method: "POST", body: { text }, auth: "required" }),
  deleteComment: (commentId) =>
    request(`/api/comments/${commentId}`, { method: "DELETE", auth: "required" }),

  // /api/saved-posts
  savedPosts: () => request("/api/saved-posts", { auth: "required" }),
  savePost: (postId) => request(`/api/saved-posts/${postId}`, { method: "POST", auth: "required" }),
  unsavePost: (postId) => request(`/api/saved-posts/${postId}`, { method: "DELETE", auth: "required" }),
};

/* ------------------------------------------------------------------ */
/* Admin API (the server checks the admin role on every one of these)  */
/* ------------------------------------------------------------------ */
const query = (params = {}) => {
  const clean = Object.entries(params).filter(([, v]) => v !== undefined && v !== "" && v !== null);
  return clean.length ? `?${new URLSearchParams(clean).toString()}` : "";
};

export const adminApi = {
  overview: () => request("/api/admin/overview", { auth: "required" }),
  analytics: (days, sortBy) => request(`/api/admin/analytics${query({ days, sortBy })}`, { auth: "required" }),
  users: (params) => request(`/api/admin/users${query(params)}`, { auth: "required" }),
  setBlocked: (id, blocked) =>
    request(`/api/admin/users/${id}/status`, { method: "PATCH", body: { blocked }, auth: "required" }),
  deleteUser: (id) => request(`/api/admin/users/${id}`, { method: "DELETE", auth: "required" }),
  posts: (params) => request(`/api/admin/posts${query(params)}`, { auth: "required" }),
  deletePost: (id) => request(`/api/admin/posts/${id}`, { method: "DELETE", auth: "required" }),
  comments: (params) => request(`/api/admin/comments${query(params)}`, { auth: "required" }),
  deleteComment: (id) => request(`/api/admin/comments/${id}`, { method: "DELETE", auth: "required" }),
};
