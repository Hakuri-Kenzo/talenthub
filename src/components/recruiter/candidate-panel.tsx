"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { applications } from "@/lib/data";
import { matchSkills } from "@/lib/hiring";
import { isLink } from "@/lib/person";
import { STAGES, type Application, type Job, type Stage } from "@/lib/types";
import { shortDate } from "@/lib/utils";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { inputClass } from "../ui/field";
import { withToast } from "../ui/toast";
import { shift } from "./pipeline";

export function CandidatePanel({ person: a, job, onClose }: { person?: Application; job?: Job; onClose: () => void }) {
  return (
    <Dialog open={Boolean(a)} onClose={onClose} title={a?.name ?? "Candidate"} side>
      {a && <Panel key={a.id} person={a} job={job} />}
    </Dialog>
  );
}

function Panel({ person: a, job }: { person: Application; job?: Job }) {
  const [note, setNote] = useState(a.privateNote);
  const extra = a.skills.filter((s) => !job?.skills.some((x) => x.toLowerCase() === s.toLowerCase()));
  return (
    <div className="-mx-5 -mb-5 min-h-0 flex-1 space-y-7 overflow-y-auto px-5 pb-8">
      <div>
        <p className="text-lg">{a.headline}</p>
        <p className="text-muted">{[a.location, `${a.years} ${a.years === 1 ? "year" : "years"} working`].filter(Boolean).join(", ")}</p>
        <p className="mt-2 [overflow-wrap:anywhere]"><a className="text-accent underline underline-offset-4" href={`mailto:${a.email}`}>{a.email}</a>{a.phone && `, ${a.phone}`}</p>
        {isLink(a.link) && <p><a className="text-accent underline underline-offset-4" href={a.link} target="_blank" rel="noopener noreferrer nofollow">CV or portfolio</a></p>}
      </div>
      <div className="bg-wash p-4">
        <p>Applied for <strong>{a.jobTitle}</strong></p>
        <label className="mt-3 block text-sm font-medium">Stage
          <select className={`${inputClass} mt-1 text-base font-normal`} disabled={a.stage === "Withdrawn"} value={a.stage} onChange={(e) => shift(a, e.target.value as Stage)}>
            {STAGES.map((s) => <option key={s}>{s}</option>)}
            <option>Declined</option>
            {a.stage === "Withdrawn" && <option>Withdrawn</option>}
          </select>
        </label>
      </div>
      <section><h3 className="text-lg">In their words</h3><p className="mt-2 whitespace-pre-line [overflow-wrap:anywhere]">{a.message}</p>{a.about && <p className="mt-3 whitespace-pre-line text-muted [overflow-wrap:anywhere]">{a.about}</p>}</section>
      {job && (
        <section>
          <h3 className="text-lg">Skills asked for</h3>
          <ul className="mt-2">{matchSkills(job.skills, a.skills).map(({ skill, met }) => <li key={skill} className="flex items-center gap-2 py-1">{met ? <Check className="size-4 text-accent" aria-label="Has" /> : <X className="size-4 text-muted" aria-label="Not listed" />}<span className={met ? "font-semibold" : "text-muted"}>{skill}</span></li>)}</ul>
          {extra.length > 0 && <p className="mt-2 text-muted">Also: {extra.join(", ")}</p>}
        </section>
      )}
      <form onSubmit={(e) => { e.preventDefault(); void withToast(() => applications.update(a.id, { privateNote: note.trim() }), "Note saved"); }}>
        <label className="block text-lg font-extrabold tracking-tight">Private note<textarea rows={3} maxLength={2000} className={`${inputClass} mt-2 text-base font-normal tracking-normal`} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <p className="mb-3 mt-1 text-sm text-muted">Candidates never see this.</p>
        <Button type="submit" look="outline" small disabled={note.trim() === a.privateNote}>Save note</Button>
      </form>
      <section><h3 className="text-lg">History</h3><ol className="mt-2">{a.history.map((h, i) => <li key={i} className="flex justify-between border-b border-line py-2"><span>{h.stage}</span><span className="text-muted">{shortDate(h.at)}</span></li>)}</ol></section>
    </div>
  );
}
