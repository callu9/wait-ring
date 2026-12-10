import type { ButtonHTMLAttributes } from "react";
import { cx } from "./classNames";

type FilterChipProps = ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean };

export function FilterChip({ children, className, selected = false, type = "button", ...props }: FilterChipProps) {
  return (
    <button
      aria-pressed={selected}
      className={cx(
        "min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-bold transition-colors",
        selected ? "bg-ink text-white" : "bg-fill text-body hover:bg-line",
        className,
      )}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
