"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./button";
import { cx } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  side?: boolean;
}

/** Built on the native <dialog>, which handles focus trapping and Escape. */
export function Dialog({ open, title, onClose, children, wide, side }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cx(
        "dialog bg-surface p-0 text-ink backdrop:bg-black/50",
        side ? "dialog-side ml-auto h-dvh max-h-none w-full max-w-md" : "m-auto max-h-[92dvh] w-[calc(100%-2rem)] rounded-panel",
        !side && (wide ? "max-w-3xl" : "max-w-lg"),
      )}
    >
      {open && (
        <div className={cx("flex flex-col", side && "h-full")}>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface px-5 py-3">
            <h2 id={titleId} className="text-xl">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 grid size-11 cursor-pointer place-items-center rounded-control hover:bg-ink/5"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className={cx("p-5", side && "flex min-h-0 flex-1 flex-col")}>{children}</div>
        </div>
      )}
    </dialog>
  );
}

interface ConfirmProps {
  open: boolean;
  title: string;
  body: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function Confirm({ open, title, body, action, onConfirm, onClose }: ConfirmProps) {
  return (
    <Dialog open={open} title={title} onClose={onClose}>
      <p className="text-muted">{body}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button look="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          look="danger"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {action}
        </Button>
      </div>
    </Dialog>
  );
}
