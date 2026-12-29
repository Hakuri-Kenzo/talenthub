"use client";

import Link from "next/link";
import { profile } from "@/lib/data";
import { matchSkills } from "@/lib/hiring";
import { jobHref, pay } from "@/lib/job-search";
import { usePersisted } from "@/lib/persisted";
import { seedJobs } from "@/lib/seed";
import type { Job } from "@/lib/types";
import { cx, shortDate } from "@/lib/utils";
import { CompanyMark } from "./company-mark";
import { SaveButton } from "./save-button";

export const seededJobs = new Set(seedJobs.map((j) => j.id));

interface JobRowProps {
  job: Job;
  active?: boolean;
  /** On wide screens the list opens jobs beside itself instead of leaving the page. */
  onOpen?: () => boolean;
}

export function JobRow({ job: j, active, onOpen }: JobRowProps) {
  const { skills } = usePersisted(profile);
  const met = matchSkills(j.skills, skills).filter((s) => s.met).length;
  return (
    <article className={cx("relative flex gap-4 border-b border-line p-4 transition-colors hover:bg-wash", active && "bg-wash shadow-[inset_4px_0_0_var(--color-accent)]")}>
      <CompanyMark name={j.company} />
      <div className="min-w-0 flex-1">
        <h2 className="text-xl tracking-tight">
          <Link href={jobHref(j.id, seededJobs)} aria-current={active ? "true" : undefined} className="after:absolute after:inset-0" onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && onOpen?.()) e.preventDefault(); }}>{j.title}</Link>
        </h2>
        <p className="mt-0.5">{j.company}, {j.location}</p>
        <p className="mt-1.5"><span className="font-bold">{pay(j)}</span><span className="text-muted">, {j.mode.toLowerCase()}, {j.type.toLowerCase()}</span></p>
        <p className="mt-1 text-sm text-muted">Posted {shortDate(j.createdAt)}{met > 0 && <span className="font-semibold text-ink">, you have {met} of {j.skills.length} skills</span>}</p>
      </div>
      <SaveButton job={j} className="relative z-10 -mr-2 -mt-2" />
    </article>
  );
}
