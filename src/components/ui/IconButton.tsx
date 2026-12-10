import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cx } from "./classNames";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  "aria-label": string;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { className, type = "button", ...props },
  ref,
) {
  return (
    <button
      className={cx(
        "grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-fill disabled:text-muted disabled:opacity-50",
        className,
      )}
      ref={ref}
      type={type}
      {...props}
    />
  );
});
