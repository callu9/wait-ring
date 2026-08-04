import type { InputHTMLAttributes } from "react";
import { cx } from "./classNames";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ className, error, hint, id, label, ...props }: TextFieldProps) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

  return <div className="space-y-2"><label className="block text-sm font-bold text-[var(--text-strong)]" htmlFor={id}>{label}</label><input aria-describedby={describedBy} aria-invalid={Boolean(error)} className={cx("min-h-11 w-full rounded-xl border bg-[var(--surface)] px-4 py-3 text-base text-[var(--text-strong)] placeholder:text-[var(--text-muted)]", error ? "border-[var(--danger)]" : "border-[var(--line)]", className)} id={id} {...props} />{hint && <p className="text-sm text-[var(--text-muted)]" id={`${id}-hint`}>{hint}</p>}{error && <p className="text-sm text-[var(--danger)]" id={`${id}-error`} role="alert">{error}</p>}</div>;
}
