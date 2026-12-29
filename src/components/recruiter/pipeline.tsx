"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { matchSkills, move } from "@/lib/hiring";
import { STAGES, type Application, type Job, type Stage } from "@/lib/types";
import { cx } from "@/lib/utils";
import { inputClass } from "../ui/field";
import { withToast } from "../ui/toast";
import { CandidatePanel } from "./candidate-panel";

export const shift = (a: Application, stage: Stage) => withToast(() => move(a, stage), `${a.name}: ${stage.toLowerCase()}`);

export function Pipeline({ people, posts }: { people: Application[]; posts: Job[] }) {
  const [jobId, setJobId] = useState("");
  const [openId, setOpenId] = useState("");
  const [dragging, setDragging] = useState("");
  const [over, setOver] = useState("");
  const shown = people.filter((a) => !jobId || a.jobId === jobId);
  const withPeople = posts.filter((j) => people.some((a) => a.jobId === j.id));

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-2">
        <select aria-label="Job" className={`${inputClass} w-auto! max-w-full`} value={jobId} onChange={(e) => setJobId(e.target.value)}><option value="">Every job</option>{withPeople.map((j) => <option key={j.id} value={j.id}>{j.title}, {j.company}</option>)}</select>
        <p className="text-muted">Drag a card to move someone, or open it and choose a stage.</p>
      </div>
      <div className="overflow-x-auto pb-3" tabIndex={0} role="region" aria-label="Pipeline">
        <div className="grid min-w-[62rem] grid-cols-5 border-l border-t border-ink">
          {STAGES.map((stage) => {
            const list = shown.filter((a) => a.stage === stage).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            return (
              <section
                key={stage}
                aria-label={`${stage}: ${list.length}`}
                onDragOver={(e) => { e.preventDefault(); setOver(stage); }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(""); }}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver("");
                  setDragging(""); // The card has moved to a new column, so its own dragend may never fire.
                  const a = people.find((x) => x.id === e.dataTransfer.getData("text/plain"));
                  if (a && a.stage !== stage) void shift(a, stage);
                }}
                className={cx("min-h-96 border-b border-r border-ink transition-colors", over === stage && dragging && "bg-wash")}
              >
                <h2 className="flex justify-between border-b border-ink px-3 py-2.5 text-lg tracking-tight">{stage}<span className="tabular-nums">{list.length}</span></h2>
                <ul>
                  {list.map((a) => {
                    const job = posts.find((j) => j.id === a.jobId);
                    const met = job ? matchSkills(job.skills, a.skills).filter((s) => s.met).length : 0;
                    return (
                      <motion.li key={a.id} layoutId={a.id} transition={{ duration: 0.2 }} className="border-b border-line">
                        {/* A div, because Firefox will not drag a <button>. */}
                        <div
                          role="button"
                          tabIndex={0}
                          draggable
                          onDragStart={(e) => { e.dataTransfer.setData("text/plain", a.id); e.dataTransfer.effectAllowed = "move"; setDragging(a.id); }}
                          onDragEnd={() => { setDragging(""); setOver(""); }}
                          onClick={() => setOpenId(a.id)}
                          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpenId(a.id); } }}
                          className={cx("cursor-grab bg-white p-3 hover:bg-wash active:cursor-grabbing", dragging === a.id && "opacity-40")}
                        >
                          <span className="block font-bold leading-tight">{a.name}</span>
                          <span className="mt-0.5 block text-sm text-muted">{a.headline}</span>
                          <span className="mt-2 block text-sm">{a.jobTitle}</span>
                          {job && <span className="mt-1.5 flex gap-0.5" role="img" aria-label={`${met} of ${job.skills.length} skills`}>{job.skills.map((s, i) => <span key={s} className={cx("h-1.5 flex-1", i < met ? "bg-accent" : "bg-line")} />)}</span>}
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
                {!list.length && <p className="p-3 text-sm text-muted">Nobody here.</p>}
              </section>
            );
          })}
        </div>
      </div>
      <p className="mt-2 text-muted">{shown.filter((a) => a.stage === "Declined").length} declined and {shown.filter((a) => a.stage === "Withdrawn").length} withdrawn are listed under Candidates.</p>
      <CandidatePanel person={people.find((a) => a.id === openId)} job={posts.find((j) => j.id === people.find((a) => a.id === openId)?.jobId)} onClose={() => setOpenId("")} />
    </>
  );
}
