"use client";

import { useState } from "react";
import { UserSearch } from "lucide-react";
import { ENDINGS, STAGES, type Application, type Job } from "@/lib/types";
import { shortDate } from "@/lib/utils";
import { inputClass } from "../ui/field";
import { Empty } from "../ui/states";
import { CandidatePanel } from "./candidate-panel";

export function Candidates({ people, posts }: { people: Application[]; posts: Job[] }) {
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("");
  const [openId, setOpenId] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = people.filter((a) => {
    const text = `${a.name} ${a.email} ${a.headline} ${a.location} ${a.jobTitle} ${a.company} ${a.skills.join(" ")}`.toLowerCase();
    return (!stage || a.stage === stage) && words.every((w) => text.includes(w));
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const open = people.find((a) => a.id === openId);
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-3">
        <input type="search" aria-label="Find a candidate" placeholder="Name, skill, place or job" className={`${inputClass} max-w-md flex-1`} value={query} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Stage" className={`${inputClass} w-auto!`} value={stage} onChange={(e) => setStage(e.target.value)}><option value="">Any stage</option>{[...STAGES, ...ENDINGS].map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      {!shown.length && <Empty icon={UserSearch} title="Nobody matches" body="Try one skill or part of a name." />}
      <ul className="border-t border-ink">
        {shown.map((a) => (
          <li key={a.id} className="border-b border-line">
            <button type="button" onClick={() => setOpenId(a.id)} className="grid w-full cursor-pointer gap-x-6 gap-y-1 px-2 py-4 text-left hover:bg-wash md:grid-cols-[1.2fr_1.4fr_7rem_7rem]">
              <span><span className="block font-bold">{a.name}</span><span className="text-sm text-muted">{a.headline}</span></span>
              <span><span className="block">{a.jobTitle}</span><span className="text-sm text-muted">{a.skills.join(", ")}</span></span>
              <span className="font-semibold">{a.stage}</span><span className="text-muted">{shortDate(a.createdAt)}</span>
            </button>
          </li>
        ))}
      </ul>
      <CandidatePanel person={open} job={posts.find((j) => j.id === open?.jobId)} onClose={() => setOpenId("")} />
    </>
  );
}
