const API_BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

// Build a complete API URL while ensuring there is exactly one separator
export const apiUrl = (path) => {
    return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};
