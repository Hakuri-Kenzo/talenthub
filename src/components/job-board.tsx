"use client";

import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { jobs } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { LISTS, NO_FILTERS, SORTS, readQuery, searchJobs, writeQuery, type JobQuery, type Sort } from "@/lib/job-search";
import { FIELDS, LEVELS, MODES, TYPES } from "@/lib/types";
import { replaceQuery } from "@/lib/url";
import { JobDetail } from "./job-detail";
import { JobRow } from "./job-row";
import { Button } from "./ui/button";
import { Dialog } from "./ui/dialog";
import { Field, inputClass } from "./ui/field";
import { Empty, LoadError, LoadingRows } from "./ui/states";

const OPTIONS = { field: ["Kind of work", FIELDS], mode: ["Where", MODES], level: ["Level", LEVELS], type: ["Contract", TYPES] } as const;

const WIDE = "(min-width: 64rem)";
const watchWidth = (notify: () => void) => {
  const media = window.matchMedia(WIDE);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
/** True when there is room to read a job beside the list. */
const useWide = () => useSyncExternalStore(watchWidth, () => window.matchMedia(WIDE).matches, () => false);

export function JobBoard() {
  const wide = useWide();
  const f = readQuery(useSearchParams());
  const { status, rows, error } = useCollection(jobs);
  const [sheet, setSheet] = useState(false);
  const [openId, setOpenId] = useState("");
  // The boxes keep their own text so typing never waits for the address to update.
  const [text, setText] = useState({ q: f.q, place: f.place });
  const [seen, setSeen] = useState({ q: f.q, place: f.place });
  if (seen.q !== f.q || seen.place !== f.place) {
    setSeen({ q: f.q, place: f.place });
    if (!f.q && !f.place) setText({ q: "", place: "" });
  }

  const results = searchJobs(rows, f);
  const shown = results.find((j) => j.id === openId) ?? results[0];
  const count = LISTS.reduce((n, k) => n + f[k].length, 0) + (f.pay ? 1 : 0);
  const update = (patch: Partial<JobQuery>) => replaceQuery(writeQuery({ ...readQuery(new URLSearchParams(window.location.search)), ...patch }));
  const type = (patch: Partial<typeof text>) => { setText({ ...text, ...patch }); update(patch); };
  const clear = () => { setText({ q: "", place: "" }); replaceQuery(""); };
  const jobsWord = (n: number) => `${n} ${n === 1 ? "job" : "jobs"}`;

  return (
    <>
      <h1 className="text-5xl font-black tracking-[-0.055em] md:text-7xl">Find a job</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-[1.4fr_1fr_auto_auto]">
        <input type="search" aria-label="Job title, skill or company" placeholder="Job title, skill or company" className={`${inputClass} col-span-2 lg:col-span-1`} value={text.q} onChange={(e) => type({ q: e.target.value })} />
        <input type="search" aria-label="Place" placeholder="City, country or remote" className={`${inputClass} col-span-2 lg:col-span-1`} value={text.place} onChange={(e) => type({ place: e.target.value })} />
        <Button look="outline" onClick={() => setSheet(true)}><SlidersHorizontal className="size-4" aria-hidden /> Filters{count > 0 && ` (${count})`}</Button>
        <select aria-label="Sort" className={inputClass} value={f.sort} onChange={(e) => update({ sort: e.target.value as Sort })}>{Object.entries(SORTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </div>

      <p role="status" className="py-4 text-muted">{status === "ready" ? jobsWord(results.length) : "Loading jobs"}</p>
      {status === "loading" && <LoadingRows />}
      {status === "error" && <LoadError what="the jobs" detail={error} onRetry={() => jobs.reload()} />}
      {status === "ready" && results.length === 0 && (
        <Empty icon={SearchX} title="No jobs match" body="Try fewer filters, a wider place, or a shorter search."><Button look="outline" onClick={clear}>Clear everything</Button></Empty>
      )}
      {results.length > 0 && (
        <div className="grid grid-cols-1 border-t border-ink lg:grid-cols-[25rem_1fr]">
          <div className="lg:border-r lg:border-line">
            {results.map((j) => (
              <JobRow key={j.id} job={j} onOpen={() => { if (wide) setOpenId(j.id); return wide; }} active={wide && shown?.id === j.id} />
            ))}
          </div>
          {shown && wide && (
            <div>
              <div className="sticky top-0 max-h-dvh overflow-y-auto pb-10 pl-10 pr-2 pt-8" tabIndex={0} role="region" aria-label={`${shown.title} at ${shown.company}`}>
                <JobDetail key={shown.id} id={shown.id} embedded />
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog open={sheet} onClose={() => setSheet(false)} title="Filters" side>
        <div className="space-y-7">
          {(["field", "mode", "level", "type"] as const).map((key) => (
            <fieldset key={key}>
              <legend className="mb-1 font-bold">{OPTIONS[key][0]}</legend>
              <div className="grid grid-cols-2">
                {OPTIONS[key][1].map((o) => (
                  <label key={o} className="flex min-h-11 cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-accent" checked={f[key].includes(o)} onChange={(e) => update({ [key]: e.target.checked ? [...f[key], o] : f[key].filter((x) => x !== o) })} />{o}</label>
                ))}
              </div>
            </fieldset>
          ))}
          <Field id="pay" label={f.pay ? `Pays at least $${f.pay / 1000}k a year` : "Any pay"}>
            <input id="pay" type="range" min={0} max={100000} step={10000} value={f.pay} onChange={(e) => update({ pay: Number(e.target.value) })} className="min-h-11 w-full accent-accent" />
          </Field>
          <div className="flex gap-3">
            <Button className="flex-1" onClick={() => setSheet(false)}>Show {jobsWord(results.length)}</Button>
            <Button look="outline" onClick={() => update({ field: NO_FILTERS.field, mode: [], type: [], level: [], pay: 0 })}>Clear</Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
