import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export function EmptyState({
  action,
  description,
  icon = "ticket",
  title,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: IconName;
}) {
  return (
    <section className="flex flex-col items-center px-5 py-14 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-fill text-muted">
        <Icon className="size-6" name={icon} />
      </span>
      <h2 className="mt-4 text-lg font-bold text-ink">{title}</h2>
      <p className="mt-1.5 text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}
