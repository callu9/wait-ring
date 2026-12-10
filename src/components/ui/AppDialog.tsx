"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";

type AppDialogProps = { children: ReactNode; onClose: () => void; open: boolean; title: string };

const focusableSelector =
  "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

/**
 * 화면 아래에서 올라오는 시트. 포커스를 안에 가두고, 닫히면 열었던 요소로 포커스를 돌려준다.
 * 열었던 요소가 그사이 사라졌으면(취소한 항목의 버튼 등) 본문의 첫 조작 요소로 보낸다.
 */
export function AppDialog({ children, onClose, open, title }: AppDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
      else document.querySelector<HTMLElement>("main a[href], main button:not([disabled])")?.focus();
    };
  }, [open]);

  if (!open) return null;

  function trapFocus(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;
    const nodes = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    // 시트의 빈 곳을 누르면 포커스가 시트 자체에 온다. 거기서 뒤로 가도 시트 안에 머문다.
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    }
    if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex animate-fade items-end justify-center bg-black/50"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
    >
      <div
        aria-labelledby={titleId}
        aria-modal="true"
        className="max-h-[88dvh] w-full max-w-[480px] animate-sheet overflow-y-auto overflow-x-hidden rounded-t-3xl bg-surface px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3 outline-none"
        onKeyDown={trapFocus}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-ink" id={titleId}>
            {title}
          </h2>
          <IconButton aria-label="닫기" className="-mr-2" onClick={onClose} ref={closeButtonRef}>
            <Icon name="close" />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}
