"use client";

/**
 * Reusable quick-prompt chips displayed above the chat composer.
 */
export function SuggestedPrompts({
  prompts = [],
  onSelectPrompt,
  disabled = false,
}) {
  if (!prompts.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={disabled}
          onClick={() => onSelectPrompt?.(prompt)}
          className="rounded-full border border-slate-700/70 bg-[#131b26] px-3.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-emerald-500/50 hover:bg-[#192331] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
