"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FileStack } from "lucide-react";
import { myApplications } from "@/lib/data";
import { refreshMine, withdraw } from "@/lib/hiring";
import { jobHref } from "@/lib/job-search";
import { usePersisted } from "@/lib/persisted";
import { STAGES, type Application } from "@/lib/types";
import { cx, shortDate } from "@/lib/utils";
import { CompanyMark } from "./company-mark";
import { seededJobs } from "./job-row";
import { Button, ButtonLink } from "./ui/button";
import { Confirm } from "./ui/dialog";
import { Empty } from "./ui/states";
import { withToast } from "./ui/toast";

export function MyApplications() {
  const mine = usePersisted(myApplications);
  const [leaving, setLeaving] = useState<Application | null>(null);
  useEffect(() => { void refreshMine().catch(() => {}); }, []);

  if (!mine.length) return <Empty icon={FileStack} title="No applications yet" body="Once you apply, every step shows here with its date."><ButtonLink href="/jobs/">Find a job</ButtonLink></Empty>;
  return (
    <>
      <ul className="border-t border-ink">
        {mine.map((a) => {
          const ended = a.stage === "Declined" || a.stage === "Withdrawn";
          return (
            <li key={a.id} className="border-b border-line py-7">
              <div className="flex gap-4">
                <CompanyMark name={a.company} />
                <div className="flex-1"><h2 className="text-2xl"><Link className="underline-offset-4 hover:underline" href={jobHref(a.jobId, seededJobs)}>{a.jobTitle}</Link></h2><p className="mt-1">{a.company}</p></div>
              </div>
              {ended ? (
                <p className="mt-5 bg-wash p-4"><strong>{a.stage}</strong> on {shortDate(a.history[a.history.length - 1].at)}.{a.stage === "Declined" && " The company chose not to go further this time."}</p>
              ) : (
                <ol className="mt-6 grid grid-cols-5 gap-1" aria-label={`Now at: ${a.stage}`}>
                  {STAGES.map((s, i) => {
                    const reached = i <= STAGES.indexOf(a.stage as (typeof STAGES)[number]);
                    const when = [...a.history].reverse().find((h) => h.stage === s);
                    return <li key={s} aria-current={a.stage === s ? "step" : undefined} className={cx("min-w-0 border-t-4 pt-2 text-[0.8rem] sm:text-base", reached ? "border-accent font-bold" : "border-line text-muted")}><span className="block truncate">{s}</span>{reached && when && <span className="hidden text-sm font-normal text-muted sm:block">{shortDate(when.at)}</span>}</li>;
                  })}
                </ol>
              )}
              {!ended && a.stage !== "Hired" && <Button look="quiet" small className="-ml-3 mt-4" onClick={() => setLeaving(a)}>Withdraw</Button>}
            </li>
          );
        })}
      </ul>
      <Confirm open={Boolean(leaving)} title="Withdraw this application?" body={`${leaving?.company} will see that you have withdrawn. You can apply again while the job is open.`} action="Withdraw application" onClose={() => setLeaving(null)} onConfirm={() => leaving && withToast(() => withdraw(leaving), "Application withdrawn")} />
    </>
  );
}
