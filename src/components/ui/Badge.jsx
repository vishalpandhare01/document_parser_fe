"use client";

const TONE_CLASSES = {
  success: "text-emerald-400",
  warning: "text-amber-400",
  danger: "text-rose-400",
  neutral: "text-slate-400",
};

const DOT_CLASSES = {
  success: "bg-emerald-400",
  warning: "bg-amber-400",
  danger: "bg-rose-400",
  neutral: "bg-slate-400",
};

/**
 * Reusable status badge with optional indicator dot.
 */
export function Badge({
  children,
  tone = "neutral",
  showDot = false,
  pulse = false,
  className = "",
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        TONE_CLASSES[tone] || TONE_CLASSES.neutral
      } ${className}`}
    >
      {showDot && (
        <span className="relative flex h-2 w-2">
          {pulse && (
            <span
              className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${
                DOT_CLASSES[tone] || DOT_CLASSES.neutral
              }`}
            />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${
              DOT_CLASSES[tone] || DOT_CLASSES.neutral
            }`}
          />
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
