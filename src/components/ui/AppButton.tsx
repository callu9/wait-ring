import type { ButtonHTMLAttributes } from "react";
import { cx } from "./classNames";

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "destructive";
  fullWidth?: boolean;
  loading?: boolean;
};

const variants = {
  primary: "bg-[var(--primary)] text-white hover:bg-[var(--primary-pressed)]",
  secondary: "bg-[var(--primary-soft)] text-[var(--primary)] hover:bg-[#f7d8c7]",
  ghost: "bg-transparent text-[var(--text-default)] hover:bg-[var(--surface-warm)]",
  destructive: "bg-[var(--danger)] text-white hover:bg-[#8c1d18]",
};

export function AppButton({
  children,
  className,
  disabled,
  fullWidth = false,
  loading = false,
  type = "button",
  variant = "primary",
  ...props
}: AppButtonProps) {
  return (
    <button
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        fullWidth && "w-full",
        className,
      )}
      disabled={disabled || loading}
      type={type}
      {...props}
    >
      {loading ? "처리 중" : children}
    </button>
  );
}
