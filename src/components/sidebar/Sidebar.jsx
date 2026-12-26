"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { IconButton } from "@/components/ui/IconButton";
import {
  DocMindLogoIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  UploadIcon,
} from "@/components/ui/Icons";
import { DocumentListItem } from "@/components/sidebar/DocumentListItem";

/**
 * Reusable left sidebar with brand header, PDF upload trigger,
 * searchable Documents Library, and FastAPI connection status.
 */
export function Sidebar({
  documents = [],
  activeDocumentId = null,
  onSelectDocument,
  onUploadFile,
  onDeleteDocument,
  onRefreshDocuments,
  isUploading = false,
  deletingId = null,
  backendStatus = "checking", // "connected" | "offline" | "checking"
  apiBaseUrl = "",
  className = "",
}) {
  const fileInputRef = useRef(null);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDocuments = documents.filter((doc) =>
    doc.file_name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      await onUploadFile?.(file);
    }
  };

  const statusConfig = {
    connected: { tone: "success", label: "Connected", pulse: true },
    offline: { tone: "danger", label: "Offline", pulse: false },
    checking: { tone: "warning", label: "Connecting...", pulse: true },
  }[backendStatus] || { tone: "neutral", label: "Unknown", pulse: false };

  return (
    <aside
      className={`flex h-full w-72 shrink-0 flex-col border-r border-slate-800/80 bg-[#0d131b] ${className}`}
    >
      {/* Hidden native file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Brand header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/70 bg-[#141c27]">
            <DocMindLogoIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-white tracking-tight">
                DocuMind AI
              </h1>
              <span
                className={`h-2 w-2 rounded-full ${
                  backendStatus === "connected"
                    ? "bg-emerald-400"
                    : backendStatus === "offline"
                    ? "bg-rose-400"
                    : "bg-amber-400"
                }`}
              />
            </div>
            <p className="text-[11px] text-slate-400">PDF Chatbot AI</p>
          </div>
        </div>

        <IconButton
          label="Search documents"
          active={showSearch}
          onClick={() => {
            setShowSearch((prev) => !prev);
            if (showSearch) setSearchQuery("");
          }}
        >
          <SearchIcon />
        </IconButton>
      </div>

      {/* Upload CTA */}
      <div className="px-4 pt-4 pb-2">
        <Button
          variant="primary"
          size="md"
          loading={isUploading}
          onClick={triggerFilePicker}
          leftIcon={<UploadIcon />}
          className="w-full"
        >
          {isUploading ? "Uploading & Indexing..." : "Upload PDF"}
        </Button>

        {showSearch && (
          <div className="mt-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter documents..."
              className="w-full rounded-lg border border-slate-700/70 bg-[#141c26] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Documents Library Header */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        <span className="text-xs font-medium text-slate-400">
          Documents Library ({filteredDocuments.length})
        </span>
        <div className="flex items-center gap-1">
          {onRefreshDocuments && (
            <IconButton
              label="Refresh documents"
              onClick={onRefreshDocuments}
              className="h-6 w-6"
            >
              <RefreshIcon className="h-3.5 w-3.5" />
            </IconButton>
          )}
          <IconButton
            label="Add PDF document"
            onClick={triggerFilePicker}
            className="h-6 w-6"
          >
            <PlusIcon className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      </div>

      {/* Documents List */}
      <div className="flex-1 space-y-1 overflow-y-auto px-2.5 py-1">
        {filteredDocuments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#111822]/60 px-3 py-6 text-center">
            <p className="text-xs font-medium text-slate-400">
              {documents.length === 0
                ? "No PDFs uploaded yet"
                : "No matching documents"}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {documents.length === 0
                ? "Upload a PDF to index it and start chatting."
                : "Try a different search term."}
            </p>
          </div>
        ) : (
          filteredDocuments.map((doc) => (
            <DocumentListItem
              key={doc.id}
              document={doc}
              isActive={doc.id === activeDocumentId}
              onSelect={onSelectDocument}
              onDelete={onDeleteDocument}
              isDeleting={deletingId === doc.id}
            />
          ))
        )}
      </div>

      {/* Footer: FastAPI Backend Status */}
      <div className="border-t border-slate-800/70 px-4 py-3">
        <div className="rounded-xl border border-slate-800/80 bg-[#121923] px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-200">
              FastAPI Backend
            </span>
            <Badge
              tone={statusConfig.tone}
              showDot
              pulse={statusConfig.pulse}
            >
              {statusConfig.label}
            </Badge>
          </div>
          {apiBaseUrl && (
            <p className="mt-1 truncate font-mono text-[11px] text-slate-500">
              {apiBaseUrl}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
