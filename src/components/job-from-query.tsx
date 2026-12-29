"use client";

import { useSearchParams } from "next/navigation";
import { JobDetail } from "./job-detail";

export function JobFromQuery() {
  return <JobDetail id={useSearchParams().get("id") ?? ""} />;
}
