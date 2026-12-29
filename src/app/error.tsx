"use client";

import { LoadError } from "@/components/ui/states";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-5xl px-5 pt-16">
      <LoadError what="this page" onRetry={reset} />
    </div>
  );
}
