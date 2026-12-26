"use client";

const VARIANT_CLASSES = {
  primary:
    "bg-[#16a37a] hover:bg-[#138c69] text-white shadow-sm shadow-emerald-950/40",
  secondary:
    "bg-[#1b2430] hover:bg-[#243040] text-slate-200 border border-slate-700/70",
  ghost:
    "bg-transparent hover:bg-slate-800/70 text-slate-300 hover:text-white",
  danger:
    "bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-lg gap-2",
  lg: "h-11 px-5 text-sm rounded-xl gap-2",
};

/**
 * Reusable button component with variant, size, icon, and loading support.
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  leftIcon = null,
  rightIcon = null,
  className = "",
  type = "button",
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        leftIcon
      )}
      {children && <span>{children}</span>}
      {!loading && rightIcon}
    </button>
  );
}
