"use client";

import Link from "next/link";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { jobs } from "@/lib/data";
import { useForm, type Errors } from "@/lib/form";
import { jobHref, pay } from "@/lib/job-search";
import { splitSkills } from "@/lib/person";
import { FIELDS, JOB_STATUSES, LEVELS, MODES, TYPES, type Application, type Job } from "@/lib/types";
import { newId, slugify } from "@/lib/utils";
import { seededJobs } from "../job-row";
import { Button } from "../ui/button";
import { Confirm, Dialog } from "../ui/dialog";
import { Field, FormFailure, inputClass } from "../ui/field";
import { toast, withToast } from "../ui/toast";

export function JobManager({ posts, people }: { posts: Job[]; people: Application[] }) {
  const [editing, setEditing] = useState<Job | "new" | null>(null);
  const [removing, setRemoving] = useState<Job | null>(null);
  const sorted = [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <>
      <Button className="mb-5" onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden /> Post a job</Button>
      <ul className="border-t border-ink">
        {sorted.map((j) => {
          const count = people.filter((a) => a.jobId === j.id).length;
          return (
            <li key={j.id} className="grid items-center gap-x-6 gap-y-2 border-b border-line py-4 md:grid-cols-[1.6fr_1fr_8.5rem_auto]">
              <div>{j.status === "Draft" ? <p className="text-xl font-extrabold tracking-tight">{j.title}</p> : <Link href={jobHref(j.id, seededJobs)} className="text-xl font-extrabold tracking-tight underline-offset-4 hover:underline">{j.title}</Link>}<p className="text-muted">{j.company}, {j.location}</p></div>
              <p>{pay(j)}<span className="block text-sm text-muted">{count} {count === 1 ? "application" : "applications"}</span></p>
              <select aria-label={`Status of ${j.title}`} className={inputClass} value={j.status} onChange={(e) => withToast(() => jobs.update(j.id, { status: e.target.value as Job["status"] }), `${j.title} is now ${e.target.value.toLowerCase()}`)}>{JOB_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              <div className="-ml-3 flex md:ml-0"><Button look="quiet" small aria-label={`Edit ${j.title}`} onClick={() => setEditing(j)}><Pencil className="size-4" aria-hidden /> Edit</Button><Button look="quiet" small aria-label={`Delete ${j.title}`} onClick={() => setRemoving(j)}><Trash2 className="size-4" aria-hidden /> Delete</Button></div>
            </li>
          );
        })}
      </ul>
      {!sorted.length && <p className="py-8 text-muted">No jobs yet. Post the first one.</p>}
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "Post a job" : `Edit ${editing?.title ?? ""}`} wide>{editing && <JobForm job={editing === "new" ? null : editing} taken={posts.map((j) => j.id)} onDone={() => setEditing(null)} />}</Dialog>
      <Confirm open={Boolean(removing)} title={`Delete ${removing?.title}?`} body="The listing goes for good. Applications stay under Candidates. To stop new applications only, set it to Closed." action="Delete job" onClose={() => setRemoving(null)} onConfirm={() => removing && withToast(() => jobs.remove(removing.id), `${removing.title} deleted`)} />
    </>
  );
}

interface Values extends Pick<Job, "title" | "company" | "location" | "field" | "mode" | "type" | "level" | "status" | "summary" | "description"> { min: string; max: string; skills: string; duties: string; needs: string }

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const isPay = (s: string) => /^\d{4,7}$/.test(s.trim());

function validate(v: Values): Errors<Values> {
  const e: Errors<Values> = {};
  if (v.title.trim().length < 3) e.title = "Enter the job title.";
  if (v.company.trim().length < 2) e.company = "Enter the company.";
  if (v.location.trim().length < 2) e.location = "Enter a place, or Remote.";
  if (!isPay(v.min)) e.min = "Enter yearly pay, such as 45000.";
  if (!isPay(v.max)) e.max = "Enter yearly pay, such as 60000.";
  else if (isPay(v.min) && Number(v.max) < Number(v.min)) e.max = "Must be the same as or more than the lowest pay.";
  if (v.summary.trim().length < 10) e.summary = "Write one sentence about the job.";
  if (!splitSkills(v.skills).length) e.skills = "List at least one skill.";
  if (!lines(v.duties).length) e.duties = "List at least one thing they will do.";
  return e;
}

function JobForm({ job: j, taken, onDone }: { job: Job | null; taken: string[]; onDone: () => void }) {
  const form = useForm<Values>({
    title: j?.title ?? "", company: j?.company ?? "", location: j?.location ?? "", field: j?.field ?? "Engineering", mode: j?.mode ?? "Remote", type: j?.type ?? "Full-time", level: j?.level ?? "Mid", status: j?.status ?? "Open",
    summary: j?.summary ?? "", description: j?.description ?? "", min: String(j?.salaryMin ?? ""), max: String(j?.salaryMax ?? ""), skills: (j?.skills ?? []).join(", "), duties: (j?.duties ?? []).join("\n"), needs: (j?.needs ?? []).join("\n"),
  }, validate);
  const v = form.values;
  const text = (key: keyof Values, label: string, numeric = false, hint?: string) => <Field {...form.field(key)} label={label} hint={hint}><input {...form.field(key).control} inputMode={numeric ? "numeric" : undefined} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value)} /></Field>;
  const area = (key: "summary" | "description" | "duties" | "needs", label: string, rows: number, hint?: string) => <Field {...form.field(key)} label={label} hint={hint}><textarea {...form.field(key).control} rows={rows} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value)} /></Field>;
  const pick = <K extends "field" | "mode" | "type" | "level" | "status">(key: K, label: string, options: readonly Values[K][]) => <Field {...form.field(key)} label={label}><select {...form.field(key).control} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value as Values[K])}>{options.map((o) => <option key={o}>{o}</option>)}</select></Field>;
  return (
    <form noValidate className="space-y-5" onSubmit={form.submit(async (x) => {
      const record = { title: x.title.trim(), company: x.company.trim(), location: x.location.trim(), field: x.field, mode: x.mode, type: x.type, level: x.level, status: x.status, salaryMin: Number(x.min), salaryMax: Number(x.max), summary: x.summary.trim(), description: x.description.trim(), skills: splitSkills(x.skills), duties: lines(x.duties), needs: lines(x.needs) };
      if (j) await jobs.update(j.id, record);
      else {
        const slug = slugify(`${record.title} ${record.company}`);
        await jobs.insert({ id: slug && slug !== "view" && !taken.includes(slug) ? slug : newId("job"), ...record, createdAt: new Date().toISOString() });
      }
      toast(j ? `${record.title} updated` : `${record.title} posted`);
      onDone();
    })}>
      <div className="grid gap-5 sm:grid-cols-3">{text("title", "Job title")}{text("company", "Company")}{text("location", "Place")}</div>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-5">{pick("field", "Kind of work", FIELDS)}{pick("mode", "Where", MODES)}{pick("type", "Contract", TYPES)}{pick("level", "Level", LEVELS)}{pick("status", "Status", JOB_STATUSES)}</div>
      <div className="grid grid-cols-2 gap-5">{text("min", "Lowest pay, USD a year", true)}{text("max", "Highest pay, USD a year", true)}</div>
      {area("summary", "The job in one sentence", 2)}
      {text("skills", "Skills", false, "Separate them with commas.")}
      <div className="grid gap-5 sm:grid-cols-2">{area("duties", "What they will do", 4, "One per line.")}{area("needs", "What they bring", 4, "One per line.")}</div>
      {area("description", "About the company", 3)}
      <FormFailure message={form.failure} />
      <div className="flex justify-end gap-3"><Button look="outline" onClick={onDone}>Cancel</Button><Button type="submit" busy={form.busy}>{j ? "Save changes" : "Post job"}</Button></div>
    </form>
  );
}
