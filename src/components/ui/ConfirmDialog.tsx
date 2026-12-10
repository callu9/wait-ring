"use client";

import { AppButton } from "./AppButton";
import { AppDialog } from "./AppDialog";

export function ConfirmDialog({
  cancelLabel = "닫기",
  confirmLabel,
  description,
  onClose,
  onConfirm,
  open,
  title,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onClose: () => void;
  onConfirm: () => void;
  open: boolean;
}) {
  return (
    <AppDialog onClose={onClose} open={open} title={title}>
      <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
      <div className="mt-6 flex gap-2">
        <AppButton className="flex-1" onClick={onClose} variant="secondary">
          {cancelLabel}
        </AppButton>
        <AppButton
          className="flex-1"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          variant="destructive"
        >
          {confirmLabel}
        </AppButton>
      </div>
    </AppDialog>
  );
}
