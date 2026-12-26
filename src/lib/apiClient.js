import { buildApiUrl } from "@/constants/apiEndpoints";

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} status
   * @param {unknown} [details]
   */
  constructor(message, status, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

/**
 * Reusable HTTP client for calling FastAPI endpoints.
 * Handles JSON and FormData payloads, query parameters, timeouts, and structured errors.
 *
 * @template T
 * @param {string} endpoint
 * @param {RequestInit & { params?: Record<string, any>; timeoutMs?: number }} [options]
 * @returns {Promise<T>}
 */
export async function apiRequest(endpoint, options = {}) {
  const {
    params,
    timeoutMs = 60000,
    headers: customHeaders = {},
    body,
    signal: externalSignal,
    ...restOptions
  } = options;

  const url = buildApiUrl(endpoint, params);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const headers = {
    Accept: "application/json",
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...customHeaders,
  };

  const controller = new AbortController();
  const timeoutId =
    timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", () => controller.abort(), {
        once: true,
      });
    }
  }

  try {
    const response = await fetch(url, {
      ...restOptions,
      headers,
      body:
        body !== undefined && !isFormData && typeof body !== "string"
          ? JSON.stringify(body)
          : body,
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const data = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const errorMessage =
        (isJson && (data?.detail || data?.message)) ||
        (typeof data === "string" && data) ||
        `Request failed with status ${response.status}`;
      throw new ApiError(errorMessage, response.status, data);
    }

    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error?.name === "AbortError") {
      throw new ApiError("Request timed out or was cancelled.", 408);
    }
    throw new ApiError(
      error?.message || "Unable to reach the FastAPI server.",
      0,
      error
    );
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get: (endpoint, options = {}) =>
    apiRequest(endpoint, { ...options, method: "GET" }),
  post: (endpoint, body, options = {}) =>
    apiRequest(endpoint, { ...options, method: "POST", body }),
  put: (endpoint, body, options = {}) =>
    apiRequest(endpoint, { ...options, method: "PUT", body }),
  patch: (endpoint, body, options = {}) =>
    apiRequest(endpoint, { ...options, method: "PATCH", body }),
  delete: (endpoint, options = {}) =>
    apiRequest(endpoint, { ...options, method: "DELETE" }),
};
