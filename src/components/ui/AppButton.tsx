import type { ButtonHTMLAttributes } from "react";
import { cx } from "./classNames";

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "dark" | "ghost" | "destructive";
  fullWidth?: boolean;
};

export const buttonBase =
  "inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-4 text-[15px] font-bold transition-colors disabled:cursor-not-allowed disabled:bg-fill disabled:text-muted";

export const buttonVariants = {
  primary: "bg-brand-ink text-white hover:bg-[#b93200]",
  secondary: "bg-fill text-ink hover:bg-line",
  dark: "bg-ink text-white hover:bg-black",
  ghost: "bg-transparent text-body hover:bg-fill",
  destructive: "bg-danger text-white hover:bg-[#a32016]",
};

export function AppButton({ children, className, fullWidth = false, type = "button", variant = "primary", ...props }: AppButtonProps) {
  return (
    <button className={cx(buttonBase, buttonVariants[variant], fullWidth && "w-full", className)} type={type} {...props}>
      {children}
    </button>
  );
}
