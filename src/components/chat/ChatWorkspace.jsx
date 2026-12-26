"use client";

import { useEffect, useRef } from "react";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { ChatMessage } from "@/components/chat/ChatMessage";
import { ChatInput } from "@/components/chat/ChatInput";
import { SuggestedPrompts } from "@/components/chat/SuggestedPrompts";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { FilePdfIcon, UploadIcon } from "@/components/ui/Icons";

const DEFAULT_PROMPTS = [
  "Summarize the key points of this document",
  "What are the main policies or rules mentioned?",
  "List any important dates, numbers, or limits",
];

/**
 * Reusable main chat workspace that coordinates header, message feed,
 * suggested prompts, and composer input.
 */
export function ChatWorkspace({
  activeDocument = null,
  messages = [],
  isSending = false,
  isUploading = false,
  isSidebarOpen = true,
  onToggleSidebar,
  onSendMessage,
  onUploadFile,
  suggestedPrompts = DEFAULT_PROMPTS,
  errorBanner = null,
  onDismissError,
}) {
  const bottomRef = useRef(null);
  const emptyUploadRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-[#0b1017]">
      <ChatHeader
        document={activeDocument}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={onToggleSidebar}
      />

      {errorBanner && (
        <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200 sm:mx-6">
          <span>{errorBanner}</span>
          {onDismissError && (
            <button
              type="button"
              onClick={onDismissError}
              className="text-rose-300 hover:text-white cursor-pointer"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {!activeDocument ? (
        <>
          <input
            ref={emptyUploadRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) await onUploadFile?.(file);
            }}
          />
          <EmptyState
            icon={<FilePdfIcon className="h-7 w-7" />}
            title="Upload a PDF to start chatting"
            description="Your document will be uploaded to the FastAPI backend, split into chunks, and indexed with pgvector for AI question answering."
            action={
              <Button
                variant="primary"
                size="lg"
                loading={isUploading}
                leftIcon={<UploadIcon />}
                onClick={() => emptyUploadRef.current?.click()}
              >
                {isUploading ? "Uploading & Indexing..." : "Upload PDF Document"}
              </Button>
            }
          />
        </>
      ) : (
        <>
          {/* Message feed */}
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto flex max-w-4xl flex-col gap-4">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}

              {isSending && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-slate-800/90 bg-[#141d28] px-4 py-3 text-xs text-slate-400">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400 [animation-delay:-0.1s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-400" />
                    <span className="ml-1">Analyzing document...</span>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </div>

          {/* Bottom suggested prompts + composer */}
          <div className="border-t border-slate-800/60 bg-[#0b1017]/95 px-4 py-4 sm:px-8">
            <div className="mx-auto flex max-w-4xl flex-col gap-3">
              <SuggestedPrompts
                prompts={suggestedPrompts}
                onSelectPrompt={onSendMessage}
                disabled={isSending}
              />
              <ChatInput
                onSendMessage={onSendMessage}
                onAttachFile={onUploadFile}
                disabled={!activeDocument}
                isSending={isSending}
                placeholder={`Ask DocuMind AI about ${activeDocument.file_name}...`}
              />
            </div>
          </div>
        </>
      )}
    </main>
  );
}
