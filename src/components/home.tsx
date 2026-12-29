"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { jobs } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { NO_FILTERS, jobHref, pay, searchJobs, writeQuery } from "@/lib/job-search";
import { FIELDS } from "@/lib/types";
import { cx } from "@/lib/utils";
import { CompanyMark } from "./company-mark";
import { seededJobs } from "./job-row";
import { Button } from "./ui/button";

export function HomeSearch() {
  const router = useRouter();
  const box = "min-h-14 w-full border-2 border-ink bg-white px-4 text-lg placeholder:text-muted";
  return (
    <form role="search" className="mt-9 grid gap-3 md:grid-cols-[1.4fr_1fr_auto]" onSubmit={(e) => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const query = writeQuery({ q: String(data.get("q")).trim(), place: String(data.get("place")).trim() });
      router.push(`/jobs/${query ? `?${query}` : ""}`);
    }}>
      <div><label htmlFor="home-q" className="sr-only">Job title, skill or company</label><input id="home-q" name="q" type="search" placeholder="Job title, skill or company" className={box} /></div>
      <div><label htmlFor="home-place" className="sr-only">Place</label><input id="home-place" name="place" type="search" placeholder="City, country or remote" className={box} /></div>
      <Button type="submit" className="min-h-14 px-9 text-lg">Search</Button>
    </form>
  );
}

export function Classifieds() {
  const { rows } = useCollection(jobs);
  const latest = searchJobs(rows, NO_FILTERS).slice(0, 8);
  return (
    <section className="pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-3xl md:text-4xl">New this week</h2>
        <Link href="/jobs/" className="py-2 font-semibold text-accent underline underline-offset-4">See all {searchJobs(rows, NO_FILTERS).length} jobs</Link>
      </div>
      <div className="classifieds mt-6">
        {latest.map((j, i) => (
          <article key={j.id} className={cx("group relative mb-7 border-t border-ink pt-4", i === 0 && "border-t-0 bg-wash p-5 pt-5")}>
            {i === 0 && <CompanyMark name={j.company} className="mb-5 size-16 text-4xl" />}
            <h3 className={i === 0 ? "text-4xl" : "text-2xl"}><Link href={jobHref(j.id, seededJobs)} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{j.title}</Link></h3>
            <p className="mt-1.5 font-semibold">{j.company}, {j.location}</p>
            <p className="mt-2 text-muted">{j.summary}</p>
            <p className="mt-2 font-bold">{pay(j)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function FieldIndex() {
  const { rows } = useCollection(jobs);
  return (
    <section className="pt-12">
      <h2 className="text-3xl md:text-4xl">By kind of work</h2>
      <ul className="mt-5 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        {FIELDS.map((f) => (
          <li key={f} className="border-b border-r border-line">
            <Link href={`/jobs/?field=${f}`} className="flex items-baseline justify-between p-5 text-2xl font-bold tracking-tight transition-colors hover:bg-accent hover:text-white">{f}<span className="text-lg font-medium tabular-nums">{searchJobs(rows, { ...NO_FILTERS, field: [f] }).length}</span></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
