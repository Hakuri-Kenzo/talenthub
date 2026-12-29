"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Briefcase, Check } from "lucide-react";
import { jobs, myApplications, profile } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { matchSkills } from "@/lib/hiring";
import { pay } from "@/lib/job-search";
import { usePersisted } from "@/lib/persisted";
import { cx, shortDate } from "@/lib/utils";
import { ApplyForm } from "./apply-form";
import { CompanyMark } from "./company-mark";
import { SaveButton } from "./save-button";
import { Button, ButtonLink } from "./ui/button";
import { Dialog } from "./ui/dialog";
import { Empty, LoadError, LoadingRows } from "./ui/states";

export function JobDetail({ id, embedded }: { id: string; embedded?: boolean }) {
  const { status, rows, error } = useCollection(jobs);
  const mine = usePersisted(myApplications);
  const { skills } = usePersisted(profile);
  const [applying, setApplying] = useState(false);
  const j = rows.find((x) => x.id === id && x.status !== "Draft");
  const wrap = embedded ? "" : "mx-auto max-w-4xl px-5 pt-6 md:px-8";

  if (!j)
    return (
      <div className={wrap}>
        {status === "loading" && <LoadingRows />}
        {status === "error" && <LoadError what="this job" detail={error} onRetry={() => jobs.reload()} />}
        {status === "ready" && <Empty icon={Briefcase} title="This job is no longer listed" body="The company took it down."><ButtonLink href="/jobs/">See open jobs</ButtonLink></Empty>}
      </div>
    );

  const applied = mine.find((a) => a.jobId === j.id && a.stage !== "Withdrawn");
  const Title = embedded ? "h2" : "h1";
  const matched = matchSkills(j.skills, skills);
  const facts = [["Pay", `${pay(j)} a year`], ["Place", `${j.location}, ${j.mode.toLowerCase()}`], ["Contract", j.type], ["Level", j.level]];

  return (
    <article className={wrap}>
      {!embedded && <Link href="/jobs/" className="mb-6 inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink"><ArrowLeft className="size-4" aria-hidden /> All jobs</Link>}
      <div className="flex items-center gap-4"><CompanyMark name={j.company} className="size-14 text-3xl" /><p className="text-lg font-semibold">{j.company}</p><SaveButton job={j} className="ml-auto border border-line-strong" /></div>
      <Title className={cx("mt-5 font-black tracking-[-0.05em]", embedded ? "text-5xl" : "text-5xl md:text-7xl")}>{j.title}</Title>
      <p className="mt-4 max-w-2xl text-xl leading-snug">{j.summary}</p>
      <dl className="mt-7 grid grid-cols-1 border-t border-ink sm:grid-cols-2">
        {facts.map(([k, v]) => <div key={k} className="border-b border-line py-3 pr-4"><dt className="text-sm text-muted">{k}</dt><dd className="text-lg font-bold">{v}</dd></div>)}
      </dl>
      <div className="mt-7">
        {applied ? (
          <div className="flex flex-wrap items-center gap-4 bg-wash p-4"><p className="font-semibold">You applied on {shortDate(applied.createdAt)}.</p><ButtonLink href="/applications/" look="outline" small>Follow it</ButtonLink></div>
        ) : j.status === "Closed" ? (
          <p className="bg-wash p-4 font-semibold">This job has closed.</p>
        ) : (
          <Button className="min-h-13 w-full px-9 text-lg sm:w-auto" onClick={() => setApplying(true)}>Apply for this job</Button>
        )}
      </div>
      <section className="mt-10"><h3 className="text-2xl">What you will do</h3><ul className="mt-3 list-[square] space-y-2 pl-5 marker:text-accent">{j.duties.map((d) => <li key={d} className="pl-1">{d}</li>)}</ul></section>
      <section className="mt-9"><h3 className="text-2xl">What you bring</h3><ul className="mt-3 list-[square] space-y-2 pl-5 marker:text-accent">{j.needs.map((d) => <li key={d} className="pl-1">{d}</li>)}</ul></section>
      <section className="mt-9">
        <h3 className="text-2xl">Skills</h3>
        <ul className="mt-3 flex flex-wrap gap-2">{matched.map(({ skill, met }) => <li key={skill} className={cx("flex items-center gap-1.5 border px-3 py-1.5", met ? "border-ink bg-ink text-white" : "border-line-strong")}>{met && <Check className="size-4" aria-label="You have this:" />}{skill}</li>)}</ul>
        {skills.length === 0 && <p className="mt-3 text-muted"><Link href="/profile/" className="text-accent underline underline-offset-4">Add your skills</Link> to see how well you match.</p>}
      </section>
      {j.description && <section className="mt-9"><h3 className="text-2xl">About {j.company}</h3><p className="mt-3 max-w-prose whitespace-pre-line">{j.description}</p></section>}
      <Dialog open={applying} onClose={() => setApplying(false)} title={`Apply: ${j.title}`} wide><ApplyForm job={j} onClose={() => setApplying(false)} /></Dialog>
    </article>
  );
}
