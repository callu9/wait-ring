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

  return (
    <div className="space-y-2">
      <label className="block text-sm font-bold text-ink" htmlFor={id}>
        {label}
      </label>
      <input
        aria-describedby={describedBy}
        aria-invalid={Boolean(error)}
        className={cx(
          "min-h-12 w-full rounded-xl border bg-fill px-4 text-base text-ink placeholder:text-muted focus:bg-surface",
          error ? "border-danger" : "border-transparent",
          className,
        )}
        id={id}
        {...props}
      />
      {hint && (
        <p className="text-sm text-muted" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="text-sm font-medium text-danger" id={`${id}-error`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
