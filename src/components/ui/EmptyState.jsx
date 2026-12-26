"use client";

/**
 * Reusable empty state panel for document selection or empty chat views.
 */
export function EmptyState({ icon, title, description, action = null }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-700/70 bg-[#151d28] text-emerald-400 shadow-inner">
          {icon}
        </div>
      )}
      <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
          {description}
        </p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
