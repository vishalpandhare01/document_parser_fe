"use client";

import { useCallback, useEffect, useState } from "react";
import { API_BASE_URL } from "@/constants/apiEndpoints";
import {
  checkBackendHealth,
  deleteDocument,
  listDocuments,
  sendChatMessage,
  uploadDocument,
} from "@/services/documentService";
import { Sidebar } from "@/components/sidebar/Sidebar";
import { ChatWorkspace } from "@/components/chat/ChatWorkspace";

const CHAT_STORAGE_KEY = "documind_chat_history_v1";

function createWelcomeMessage(fileName) {
  return {
    id: `welcome-${Date.now()}`,
    role: "assistant",
    content: `Hello! I've analyzed **${fileName}**. Ask me anything about its contents, key policies, numbers, or summaries.`,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Top-level DocuMind AI workspace coordinating FastAPI document management and chat.
 */
export function DocuMindApp() {
  const [documents, setDocuments] = useState([]);
  const [activeDocumentId, setActiveDocumentId] = useState(null);
  const [chatsByFile, setChatsByFile] = useState(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });
  const [backendStatus, setBackendStatus] = useState("checking");
  const [isUploading, setIsUploading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [errorBanner, setErrorBanner] = useState(null);

  // Persist chat history to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatsByFile));
    } catch {
      // Ignore storage quota errors
    }
  }, [chatsByFile]);

  const fetchBackendData = useCallback(async () => {
    try {
      await checkBackendHealth();
      setBackendStatus("connected");
      setErrorBanner(null);

      try {
        const files = await listDocuments();
        if (Array.isArray(files)) {
          setDocuments(files);
          setActiveDocumentId((prev) =>
            prev && files.some((f) => f.id === prev)
              ? prev
              : files[0]?.id || null
          );
        }
      } catch {
        // List endpoint might return empty or fail independently
      }
    } catch {
      setBackendStatus("offline");
    }
  }, []);

  const loadInitialData = useCallback(() => {
    setBackendStatus("checking");
    void fetchBackendData();
  }, [fetchBackendData]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await fetchBackendData();
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchBackendData]);

  const activeDocument =
    documents.find((doc) => doc.id === activeDocumentId) || null;

  const activeMessages = activeDocument
    ? chatsByFile[activeDocument.id]?.length
      ? chatsByFile[activeDocument.id]
      : [createWelcomeMessage(activeDocument.file_name)]
    : [];

  const handleUploadFile = async (file) => {
    setIsUploading(true);
    setErrorBanner(null);
    try {
      const uploaded = await uploadDocument(file);
      setBackendStatus("connected");
      setDocuments((prev) => [
        uploaded,
        ...prev.filter((item) => item.id !== uploaded.id),
      ]);
      setActiveDocumentId(uploaded.id);
      setChatsByFile((prev) => ({
        ...prev,
        [uploaded.id]: [createWelcomeMessage(uploaded.file_name)],
      }));
    } catch (error) {
      setErrorBanner(
        error?.message || "Failed to upload PDF. Please check your FastAPI server."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (doc) => {
    setDeletingId(doc.id);
    setErrorBanner(null);
    try {
      await deleteDocument(doc.id);
      setDocuments((prev) => {
        const remaining = prev.filter((item) => item.id !== doc.id);
        if (activeDocumentId === doc.id) {
          setActiveDocumentId(remaining[0]?.id || null);
        }
        return remaining;
      });
      setChatsByFile((prev) => {
        const next = { ...prev };
        delete next[doc.id];
        return next;
      });
    } catch (error) {
      setErrorBanner(error?.message || "Failed to delete document.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSendMessage = async (promptText) => {
    if (!activeDocument) return;
    const fileId = activeDocument.id;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      content: promptText,
      createdAt: new Date().toISOString(),
    };

    setChatsByFile((prev) => {
      const existing = prev[fileId]?.length
        ? prev[fileId]
        : [createWelcomeMessage(activeDocument.file_name)];
      return {
        ...prev,
        [fileId]: [...existing, userMsg],
      };
    });

    setIsSending(true);
    setErrorBanner(null);

    try {
      const response = await sendChatMessage({
        fileId,
        userMessage: promptText,
      });

      const botMsg = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: response?.bot_message || "No response received from the model.",
        createdAt: new Date().toISOString(),
      };

      setChatsByFile((prev) => ({
        ...prev,
        [fileId]: [...(prev[fileId] || []), botMsg],
      }));
    } catch (error) {
      const errMsg = {
        id: `error-${Date.now()}`,
        role: "assistant",
        isError: true,
        content:
          error?.message ||
          "Unable to get a response from FastAPI. Please try again.",
        createdAt: new Date().toISOString(),
      };

      setChatsByFile((prev) => ({
        ...prev,
        [fileId]: [...(prev[fileId] || []), errMsg],
      }));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#0b1017] text-slate-100">
      {isSidebarOpen && (
        <Sidebar
          documents={documents}
          activeDocumentId={activeDocumentId}
          onSelectDocument={(doc) => setActiveDocumentId(doc.id)}
          onUploadFile={handleUploadFile}
          onDeleteDocument={handleDeleteDocument}
          onRefreshDocuments={loadInitialData}
          isUploading={isUploading}
          deletingId={deletingId}
          backendStatus={backendStatus}
          apiBaseUrl={API_BASE_URL}
        />
      )}

      <ChatWorkspace
        activeDocument={activeDocument}
        messages={activeMessages}
        isSending={isSending}
        isUploading={isUploading}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        onSendMessage={handleSendMessage}
        onUploadFile={handleUploadFile}
        errorBanner={errorBanner}
        onDismissError={() => setErrorBanner(null)}
      />
    </div>
  );
}
