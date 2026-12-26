"use client";

import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import { FilePdfIcon, SidebarToggleIcon } from "@/components/ui/Icons";
import { formatFileSize } from "@/lib/formatters";

/**
 * Reusable top header for the chat workspace displaying the active document.
 */
export function ChatHeader({
  document = null,
  onToggleSidebar,
  isSidebarOpen = true,
  actions = null,
}) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 bg-[#0e151f]/90 px-4 sm:px-6 backdrop-blur">
      <div className="flex min-w-0 items-center gap-3">
        {onToggleSidebar && (
          <IconButton
            label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            onClick={onToggleSidebar}
            active={!isSidebarOpen}
          >
            <SidebarToggleIcon />
          </IconButton>
        )}

        {document ? (
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/70 bg-[#151e2b] text-slate-300">
              <FilePdfIcon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-white">
                {document.file_name}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Badge tone="success" showDot>
                  Fully Indexed
                </Badge>
                <span className="text-slate-600">•</span>
                <span>{formatFileSize(document.file_size)}</span>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-sm font-semibold text-slate-200">
              DocuMind AI Workspace
            </h2>
            <p className="text-xs text-slate-400">
              Select or upload a PDF to begin chatting
            </p>
          </div>
        )}
      </div>

      {actions && <div className="flex items-center gap-1.5">{actions}</div>}
    </header>
  );
}
