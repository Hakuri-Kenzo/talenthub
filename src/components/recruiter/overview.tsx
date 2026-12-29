import { STAGES, type Application, type Job } from "@/lib/types";

const DAY = 86400000;

export function Overview({ people, posts }: { people: Application[]; posts: Job[] }) {
  const reached = STAGES.map((s) => ({ stage: s, count: people.filter((a) => a.history.some((h) => STAGES.indexOf(h.stage as (typeof STAGES)[number]) >= STAGES.indexOf(s))).length }));
  const active = people.filter((a) => !["Hired", "Declined", "Withdrawn"].includes(a.stage));
  const firstReplies = people.filter((a) => a.history.length > 1).map((a) => (Date.parse(a.history[1].at) - Date.parse(a.history[0].at)) / DAY).sort((a, b) => a - b);
  const median = firstReplies.length ? firstReplies[Math.floor(firstReplies.length / 2)] : null;
  const perJob = posts.filter((j) => j.status === "Open").map((j) => ({ j, count: people.filter((a) => a.jobId === j.id).length })).sort((a, b) => b.count - a.count);
  const quiet = perJob.filter((x) => !x.count);
  const stats = [["Open jobs", perJob.length], ["People in progress", active.length], ["Waiting for a first look", people.filter((a) => a.stage === "Applied").length], ["Typical time to first reply", median === null ? "No data yet" : median < 1 ? "Under a day" : `${Math.round(median)} ${Math.round(median) === 1 ? "day" : "days"}`]];
  return (
    <div className="space-y-14">
      <dl className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">{stats.map(([k, v]) => <div key={k} className="border-b border-r border-line p-5"><dt className="text-muted">{k}</dt><dd className="mt-2 text-4xl font-black tracking-tight">{v}</dd></div>)}</dl>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl">How far people get</h2>
          <ul className="mt-5 space-y-3">{reached.map((r) => <li key={r.stage} className="grid grid-cols-[6rem_1fr_2.5rem] items-center gap-3"><span>{r.stage}</span><span className="h-8 bg-wash"><span className="block h-full bg-accent" style={{ width: `${people.length ? (r.count / people.length) * 100 : 0}%` }} /></span><span className="text-right font-bold tabular-nums">{r.count}</span></li>)}</ul>
          <p className="mt-4 text-sm text-muted">Everyone who reached each stage, including people since declined.</p>
        </section>
        <section>
          <h2 className="text-2xl">Applications per open job</h2>
          <ul className="mt-3">{perJob.filter((x) => x.count).map(({ j, count }) => <li key={j.id} className="flex justify-between gap-4 border-b border-line py-3"><span>{j.title}, {j.company}</span><span className="font-bold tabular-nums">{count}</span></li>)}</ul>
          {quiet.length > 0 && <p className="mt-4 text-muted">No applications yet for {quiet.map((x) => x.j.title).join(", ")}.</p>}
        </section>
      </div>
    </div>
  );
}
