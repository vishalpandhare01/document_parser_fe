"use client";

import { useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import { PaperclipIcon, SendIcon } from "@/components/ui/Icons";

/**
 * Reusable chat composer bar with optional PDF attachment button and Enter-to-send.
 */
export function ChatInput({
  onSendMessage,
  onAttachFile,
  disabled = false,
  isSending = false,
  placeholder = "Ask DocuMind AI about your uploaded PDF...",
}) {
  const [value, setValue] = useState("");
  const fileInputRef = useRef(null);

  const canSend = Boolean(value.trim()) && !disabled && !isSending;

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled || isSending) return;
    setValue("");
    await onSendMessage?.(trimmed);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) {
      await onAttachFile?.(file);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 rounded-2xl border border-slate-700/70 bg-[#141c26] px-3 py-2 shadow-lg shadow-black/20 focus-within:border-emerald-500/60"
    >
      {onAttachFile && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <IconButton
            label="Upload another PDF"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSending}
          >
            <PaperclipIcon />
          </IconButton>
        </>
      )}

      <textarea
        rows={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled || isSending}
        placeholder={placeholder}
        className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:opacity-50"
      />

      <button
        type="submit"
        disabled={!canSend}
        aria-label="Send message"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16a37a] text-white transition-colors hover:bg-[#138c69] disabled:bg-slate-700/60 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer"
      >
        {isSending ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
        ) : (
          <SendIcon />
        )}
      </button>
    </form>
  );
}
