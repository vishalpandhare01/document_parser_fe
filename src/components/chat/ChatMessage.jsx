"use client";

import { formatShortTime } from "@/lib/formatters";

/**
 * Lightweight inline markdown-like formatter for **bold** and `code` segments.
 */
function renderInlineText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/**
 * Renders multi-line assistant/user text with clean bullet list & paragraph support.
 */
function FormattedMessageBody({ content }) {
  const lines = String(content || "").split("\n");

  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={index} className="h-1" />;
        }

        const isBullet =
          trimmed.startsWith("- ") ||
          trimmed.startsWith("* ") ||
          trimmed.startsWith("• ");

        if (isBullet) {
          return (
            <div key={index} className="flex items-start gap-2.5 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              <span>{renderInlineText(trimmed.slice(2))}</span>
            </div>
          );
        }

        return <p key={index}>{renderInlineText(line)}</p>;
      })}
    </div>
  );
}

/**
 * Reusable chat message bubble for user and assistant messages.
 */
export function ChatMessage({ message }) {
  const isUser = message.role === "user";
  const isError = Boolean(message.isError);

  return (
    <div className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 border ${
          isUser
            ? "bg-[#232e3d] border-slate-700/60 text-slate-100 rounded-br-sm"
            : isError
            ? "bg-rose-950/30 border-rose-500/40 text-rose-200 rounded-bl-sm"
            : "bg-[#141d28] border-slate-800/90 text-slate-200 rounded-bl-sm shadow-sm"
        }`}
      >
        <FormattedMessageBody content={message.content} />

        {Array.isArray(message.sources) && message.sources.length > 0 && (
          <div className="mt-3 border-t border-slate-700/60 pt-2.5">
            <p className="mb-1.5 text-[11px] font-medium text-slate-400">
              Sources:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {message.sources.map((src, idx) => (
                <span
                  key={idx}
                  className="rounded-md border border-slate-700/70 bg-[#1a2432] px-2 py-0.5 text-[11px] text-slate-300"
                >
                  {src}
                </span>
              ))}
            </div>
          </div>
        )}

        {message.createdAt && (
          <div
            className={`mt-1.5 text-[10px] ${
              isUser ? "text-right text-slate-400" : "text-slate-500"
            }`}
          >
            {formatShortTime(message.createdAt)}
          </div>
        )}
      </div>
    </div>
  );
}
