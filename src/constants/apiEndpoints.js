/**
 * Base URL for the FastAPI backend, loaded from Next.js public env variable.
 * Trailing slashes are stripped so endpoint paths can always start with "/".
 */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

/**
 * Constant API endpoint paths matching the FastAPI router definitions.
 */
export const API_ENDPOINTS = Object.freeze({
  HEALTH: "/",
  FILES: Object.freeze({
    BASE: "/files/",
    LIST: "/files/",
    UPLOAD: "/files/",
    BY_ID: (fileId) => `/files/${encodeURIComponent(fileId)}`,
    DELETE: (fileId) => `/files/${encodeURIComponent(fileId)}`,
  }),
  CHAT: Object.freeze({
    BASE: "/chat/",
    SEND: "/chat/",
  }),
});

/**
 * Builds a complete URL from an API endpoint path and optional query parameters.
 * @param {string} endpoint - Relative path from API_ENDPOINTS.
 * @param {Record<string, string | number | boolean | undefined | null>} [params]
 * @returns {string}
 */
export function buildApiUrl(endpoint, params) {
  const normalizedPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  if (params && typeof params === "object") {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}
