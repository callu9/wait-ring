import type { ButtonHTMLAttributes } from "react";
import { cx } from "./classNames";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  "aria-label": string;
};

export function IconButton({ className, type = "button", ...props }: IconButtonProps) {
  return <button className={cx("grid size-11 place-items-center rounded-full text-[var(--text-default)] transition-colors hover:bg-[var(--surface-warm)] disabled:opacity-45", className)} type={type} {...props} />;
}
