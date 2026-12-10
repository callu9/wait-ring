"use client";

import { useRef } from "react";
import { cx } from "./classNames";

export type SegmentItem<T extends string> = { value: T; label: string };

export function SegmentedControl<T extends string>({
  items,
  label,
  onChange,
  panelId,
  value,
}: {
  items: SegmentItem<T>[];
  label: string;
  onChange: (value: T) => void;
  panelId?: string;
  value: T;
}) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function move(index: number, direction: 1 | -1) {
    const nextIndex = (index + direction + items.length) % items.length;
    onChange(items[nextIndex].value);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div aria-label={label} className="flex border-b border-line" role="tablist">
      {items.map((item, index) => {
        const selected = item.value === value;
        return (
          <button
            aria-controls={panelId ? `${panelId}-${item.value}` : undefined}
            aria-selected={selected}
            className={cx(
              "-mb-px min-h-12 flex-1 border-b-2 px-3 text-[15px] font-bold transition-colors",
              selected ? "border-ink text-ink" : "border-transparent text-muted hover:text-body",
            )}
            id={panelId ? `${panelId}-tab-${item.value}` : undefined}
            key={item.value}
            onClick={() => onChange(item.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                move(index, 1);
              }
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                move(index, -1);
              }
            }}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            role="tab"
            tabIndex={selected ? 0 : -1}
            type="button"
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
