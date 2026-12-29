import { rowFromDb } from "./collection";
import { applications, jobs, myApplications } from "./data";
import { getSupabase, hasBackend } from "./supabase";
import type { Application, Job, Stage } from "./types";

export type NewApplication = Omit<Application, "id" | "stage" | "history" | "privateNote" | "createdAt" | "jobTitle" | "company">;

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export async function apply(job: Job, input: NewApplication): Promise<Application> {
  let made: Application;
  if (hasBackend) {
    const db = await getSupabase();
    const { data, error } = await db.rpc("apply_to_job", {
      p_job: job.id,
      p_person: { name: input.name, email: input.email, phone: input.phone, headline: input.headline, location: input.location, years: input.years, skills: input.skills, about: input.about, link: input.link, message: input.message },
    });
    if (error) throw new Error(error.message);
    made = { ...rowFromDb<Application>(data as object), privateNote: "" };
  } else {
    applications.start();
    const live = jobs.getSnapshot().rows.find((j) => j.id === job.id);
    if (live?.status !== "Open") throw new Error("This job has closed and no longer takes applications.");
    if (applications.getSnapshot().rows.some((a) => a.jobId === job.id && sameEmail(a.email, input.email) && a.stage !== "Withdrawn"))
      throw new Error("Someone with this email has already applied for this job.");
    const at = new Date().toISOString();
    made = { ...input, id: crypto.randomUUID(), jobTitle: job.title, company: job.company, stage: "Applied", history: [{ stage: "Applied", at }], privateNote: "", createdAt: at };
    await applications.insert(made);
  }
  myApplications.set((mine) => [made, ...mine]);
  return made;
}

/** Brings this visitor's own list up to date with what recruiters have done. */
export async function refreshMine(): Promise<void> {
  const mine = myApplications.get();
  if (!mine.length) return;
  if (hasBackend) {
    const db = await getSupabase();
    const fresh = await Promise.all(
      mine.map(async (a) => {
        const { data } = await db.rpc("track_application", { p_id: a.id, p_email: a.email });
        const row = (data as object[] | null)?.[0];
        return row ? { ...a, ...rowFromDb<Pick<Application, "stage" | "history">>(row) } : a;
      }),
    );
    myApplications.set(fresh);
    return;
  }
  applications.start();
  const rows = applications.getSnapshot().rows;
  myApplications.set(mine.map((a) => {
    const live = rows.find((r) => r.id === a.id);
    return live ? { ...a, stage: live.stage, history: live.history } : a;
  }));
}

export async function withdraw(a: Application): Promise<void> {
  if (hasBackend) {
    const db = await getSupabase();
    const { error } = await db.rpc("withdraw_application", { p_id: a.id, p_email: a.email });
    if (error) throw new Error(error.message);
  } else await move(a, "Withdrawn");
  await refreshMine();
}

export async function move(a: Application, stage: Stage): Promise<void> {
  if (a.stage === stage) return;
  // In the database a trigger writes the history, so it cannot be edited by hand.
  if (hasBackend) {
    await applications.update(a.id, { stage });
    await applications.reload();
  } else await applications.update(a.id, { stage, history: [...a.history, { stage, at: new Date().toISOString() }] });
}

const norm = (s: string) => s.trim().toLowerCase();
export function matchSkills(wanted: string[], has: string[]) {
  const own = new Set(has.map(norm));
  return wanted.map((skill) => ({ skill, met: own.has(norm(skill)) }));
}
