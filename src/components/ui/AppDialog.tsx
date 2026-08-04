"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconButton } from "./IconButton";

type AppDialogProps = { children: ReactNode; onClose: () => void; open: boolean; title: string };

const focusableSelector = "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

export function AppDialog({ children, onClose, open, title }: AppDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();
    return () => previousFocusRef.current?.focus();
  }, [open]);

  if (!open) return null;

  function trapFocus(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
    if (event.key !== "Tab") return;
    const nodes = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  return <div className="fixed inset-0 z-30 grid place-items-center bg-black/45 p-5" onMouseDown={(event) => { if (event.currentTarget === event.target) onClose(); }}><div aria-labelledby={titleId} aria-modal="true" className="w-full max-w-sm rounded-3xl bg-[var(--surface)] p-5 shadow-2xl" onKeyDown={trapFocus} ref={dialogRef} role="dialog"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold text-[var(--text-strong)]" id={titleId}>{title}</h2><IconButton aria-label="닫기" onClick={onClose} ref={closeButtonRef}>×</IconButton></div>{children}</div></div>;
}
