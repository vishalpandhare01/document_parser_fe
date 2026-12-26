"use client";

/**
 * Reusable icon-only button for toolbars and headers.
 */
export function IconButton({
  children,
  label,
  active = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
        active
          ? "bg-slate-700/80 text-white"
          : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
