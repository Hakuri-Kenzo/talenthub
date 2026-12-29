"use client";

import { Bookmark } from "lucide-react";
import { savedJobs } from "@/lib/data";
import { toggleId, usePersisted } from "@/lib/persisted";
import type { Job } from "@/lib/types";
import { cx } from "@/lib/utils";
import { toast } from "./ui/toast";

export function SaveButton({ job, className }: { job: Job; className?: string }) {
  const saved = usePersisted(savedJobs).includes(job.id);
  return (
    <button type="button" aria-pressed={saved} aria-label={`Save ${job.title} at ${job.company}`} onClick={() => toast(toggleId(savedJobs, job.id) ? "Job saved" : "Job removed from saved")} className={cx("grid size-11 shrink-0 cursor-pointer place-items-center hover:bg-wash", className)}>
      <Bookmark className={cx("size-5", saved && "fill-accent text-accent")} aria-hidden />
    </button>
  );
}
