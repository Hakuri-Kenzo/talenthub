"use client";

import { Bookmark } from "lucide-react";
import { jobs, savedJobs } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { usePersisted } from "@/lib/persisted";
import { JobRow } from "./job-row";
import { ButtonLink } from "./ui/button";
import { Empty, LoadError, LoadingRows } from "./ui/states";

export function SavedJobs() {
  const ids = usePersisted(savedJobs);
  const { status, rows, error } = useCollection(jobs);
  if (status === "loading") return <LoadingRows />;
  if (status === "error") return <LoadError what="your saved jobs" detail={error} onRetry={() => jobs.reload()} />;
  const saved = rows.filter((j) => ids.includes(j.id) && j.status !== "Draft");
  if (!saved.length) return <Empty icon={Bookmark} title="Nothing saved yet" body="Press the bookmark on a job to keep it here."><ButtonLink href="/jobs/">Find a job</ButtonLink></Empty>;
  return <div className="border-t border-ink">{saved.map((j) => <JobRow key={j.id} job={j} />)}</div>;
}
