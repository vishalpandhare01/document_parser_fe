"use client";

import { Badge } from "@/components/ui/Badge";
import { FilePdfIcon, TrashIcon } from "@/components/ui/Icons";
import { formatFileSize } from "@/lib/formatters";

/**
 * Reusable list item representing a single uploaded document in the sidebar.
 */
export function DocumentListItem({
  document,
  isActive = false,
  onSelect,
  onDelete,
  isDeleting = false,
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect?.(document)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.(document);
        }
      }}
      className={`group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 cursor-pointer border ${
        isActive
          ? "bg-[#1a2432] border-slate-700/80 text-white shadow-sm"
          : "bg-transparent border-transparent text-slate-300 hover:bg-[#141c26] hover:border-slate-800/70"
      }`}
    >
      <div
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
          isActive
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
            : "border-slate-700/70 bg-[#151d28] text-slate-400 group-hover:text-slate-200"
        }`}
      >
        <FilePdfIcon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium leading-snug">
          {document.file_name}
        </p>
        <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
          <span>{formatFileSize(document.file_size)}</span>
          {isActive && (
            <Badge tone="success" showDot>
              Indexed
            </Badge>
          )}
        </div>
      </div>

      {onDelete && (
        <button
          type="button"
          aria-label={`Delete ${document.file_name}`}
          title="Delete document"
          disabled={isDeleting}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(document);
          }}
          className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 opacity-0 transition-all hover:bg-rose-500/15 hover:text-rose-300 group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-40 cursor-pointer"
        >
          <TrashIcon />
        </button>
      )}
    </div>
  );
}
