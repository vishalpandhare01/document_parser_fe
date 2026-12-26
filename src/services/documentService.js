import { API_ENDPOINTS } from "@/constants/apiEndpoints";
import { apiClient } from "@/lib/apiClient";

/**
 * Checks whether the FastAPI backend is reachable.
 * @param {RequestInit & { timeoutMs?: number }} [options]
 */
export async function checkBackendHealth(options = {}) {
  return apiClient.get(API_ENDPOINTS.HEALTH, {
    timeoutMs: 5000,
    ...options,
  });
}

/**
 * Lists uploaded documents from the FastAPI backend.
 * @param {string} [search]
 * @param {RequestInit} [options]
 */
export async function listDocuments(search = "", options = {}) {
  return apiClient.get(API_ENDPOINTS.FILES.LIST, {
    ...options,
    params: search ? { search } : undefined,
  });
}

/**
 * Uploads a PDF/document file to FastAPI for indexing.
 * @param {File} file
 * @param {RequestInit} [options]
 */
export async function uploadDocument(file, options = {}) {
  const formData = new FormData();
  formData.append("file", file);

  return apiClient.post(API_ENDPOINTS.FILES.UPLOAD, formData, {
    timeoutMs: 120000,
    ...options,
  });
}

/**
 * Deletes a document by ID from FastAPI.
 * @param {string} fileId
 * @param {RequestInit} [options]
 */
export async function deleteDocument(fileId, options = {}) {
  return apiClient.delete(API_ENDPOINTS.FILES.DELETE(fileId), options);
}

/**
 * Sends a chat prompt scoped to a specific uploaded file_id.
 * @param {{ fileId: string; userMessage: string }} payload
 * @param {RequestInit} [options]
 */
export async function sendChatMessage({ fileId, userMessage }, options = {}) {
  return apiClient.post(
    API_ENDPOINTS.CHAT.SEND,
    {
      file_id: fileId,
      user_message: userMessage,
    },
    {
      timeoutMs: 120000,
      ...options,
    }
  );
}
