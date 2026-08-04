import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cx } from "./classNames";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  "aria-label": string;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ className, type = "button", ...props }, ref) {
  return <button className={cx("grid size-11 place-items-center rounded-full text-[var(--text-default)] transition-colors hover:bg-[var(--surface-warm)] disabled:opacity-45", className)} ref={ref} type={type} {...props} />;
});
