"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { useSyncExternalStore } from "react";

interface Toast {
  id: number;
  text: string;
  tone: "good" | "bad";
}

let toasts: Toast[] = [];
let counter = 0;
const none: Toast[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function toast(text: string, tone: Toast["tone"] = "good") {
  const id = ++counter;
  toasts = [...toasts.slice(-2), { id, text, tone }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 4200);
}

/** Runs a save and reports the result, so every admin action gives feedback. */
export async function withToast(work: () => Promise<unknown>, success: string) {
  try {
    await work();
    toast(success);
    return true;
  } catch (cause) {
    toast(cause instanceof Error ? cause.message : "That did not save. Try again.", "bad");
    return false;
  }
}

export function Toaster() {
  const items = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => toasts,
    () => none,
  );
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 sm:bottom-6"
    >
      <AnimatePresence>
        {items.map((t) => (
          <motion.p
            key={t.id}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="flex max-w-md items-center gap-2.5 rounded-control bg-ink px-4 py-3 text-sm font-medium text-paper shadow-lg"
          >
            {t.tone === "good" ? (
              <CheckCircle2 className="size-4 shrink-0" aria-hidden />
            ) : (
              <TriangleAlert className="size-4 shrink-0" aria-hidden />
            )}
            {t.text}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
