import { RotateCw, TriangleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { cx } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx("skeleton rounded-control bg-wash", className)} />;
}

export function LoadingRows({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" className="space-y-3 py-4">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-14 w-full" />
      ))}
    </div>
  );
}

interface EmptyProps {
  icon: LucideIcon;
  title: string;
  body: string;
  children?: ReactNode;
}

export function Empty({ icon: Icon, title, body, children }: EmptyProps) {
  return (
    <div className="flex flex-col items-start gap-3 border-y border-line py-12 sm:items-center sm:text-center">
      <Icon className="size-7 text-accent" aria-hidden />
      <h2 className="text-2xl">{title}</h2>
      <p className="max-w-md text-muted">{body}</p>
      {children && <div className="mt-2 flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function LoadError({ what, detail, onRetry }: { what: string; detail?: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 border-y border-line py-10">
      <TriangleAlert className="size-6 text-danger" aria-hidden />
      <h2 className="text-2xl">Could not load {what}</h2>
      <p className="max-w-md text-muted">Check your connection, then try again.{detail ? ` Details: ${detail}` : ""}</p>
      <Button look="outline" onClick={onRetry}>
        <RotateCw className="size-4" aria-hidden /> Try again
      </Button>
    </div>
  );
}
