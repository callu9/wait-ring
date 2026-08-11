"use client";

import { useRef } from "react";
import { cx } from "./classNames";

export type SegmentItem<T extends string> = { value: T; label: string; disabled?: boolean };

export function SegmentedControl<T extends string>({ items, label, onChange, panelId, value }: { items: SegmentItem<T>[]; label: string; onChange: (value: T) => void; panelId?: string; value: T }) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = Math.max(0, items.findIndex((item) => item.value === value));

  function move(index: number, direction: 1 | -1) {
    let nextIndex = index;
    do nextIndex = (nextIndex + direction + items.length) % items.length; while (items[nextIndex].disabled && nextIndex !== index);
    const next = items[nextIndex];
    if (!next.disabled) {
      onChange(next.value);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return <div aria-label={label} className="flex rounded-xl bg-[var(--surface-warm)] p-1" role="tablist">{items.map((item, index) => <button aria-controls={panelId ? `${panelId}-${item.value}` : undefined} aria-selected={item.value === value} className={cx("min-h-11 flex-1 rounded-lg px-3 text-sm font-bold transition-colors", item.value === value ? "bg-[var(--surface)] text-[var(--text-strong)] shadow-sm" : "text-[var(--text-muted)]", item.disabled && "cursor-not-allowed opacity-45")} disabled={item.disabled} id={panelId ? `${panelId}-tab-${item.value}` : undefined} key={item.value} onClick={() => onChange(item.value)} onKeyDown={(event) => { if (event.key === "ArrowRight") { event.preventDefault(); move(index, 1); } if (event.key === "ArrowLeft") { event.preventDefault(); move(index, -1); } }} ref={(element) => { tabRefs.current[index] = element; }} role="tab" tabIndex={index === selectedIndex ? 0 : -1} type="button">{item.label}</button>)}</div>;
}
