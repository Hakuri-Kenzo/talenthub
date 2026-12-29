import type { Job } from "./types";
import { money } from "./utils";

export const SORTS = { newest: "Newest", salary: "Highest pay", title: "Title, A to Z" } as const;
export type Sort = keyof typeof SORTS;

export interface JobQuery {
  q: string;
  place: string;
  field: string[];
  mode: string[];
  type: string[];
  level: string[];
  pay: number;
  sort: Sort;
}

export const LISTS = ["field", "mode", "type", "level"] as const;
export const NO_FILTERS: JobQuery = { q: "", place: "", field: [], mode: [], type: [], level: [], pay: 0, sort: "newest" };

export function readQuery(p: URLSearchParams): JobQuery {
  const list = (k: string) => (p.get(k) ?? "").split(",").filter(Boolean);
  const sort = p.get("sort") ?? "";
  const pay = Number(p.get("pay"));
  return { q: p.get("q") ?? "", place: p.get("place") ?? "", field: list("field"), mode: list("mode"), type: list("type"), level: list("level"), pay: pay > 0 ? pay : 0, sort: sort in SORTS ? (sort as Sort) : "newest" };
}

export function writeQuery(q: Partial<JobQuery>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) {
    const text = Array.isArray(v) ? v.join(",") : String(v || "");
    if (text && !(k === "sort" && text === "newest")) p.set(k, text);
  }
  return p.toString().replace(/%2C/g, ",");
}

export function searchJobs(rows: Job[], f: JobQuery): Job[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const place = f.place.trim().toLowerCase();
  const allows = (list: string[], value: string) => !list.length || list.includes(value);
  return rows
    .filter((j) => {
      const text = `${j.title} ${j.company} ${j.field} ${j.summary} ${j.skills.join(" ")}`.toLowerCase();
      return (
        j.status === "Open" && words.every((w) => text.includes(w)) && (!place || `${j.location} ${j.mode}`.toLowerCase().includes(place)) &&
        allows(f.field, j.field) && allows(f.mode, j.mode) && allows(f.type, j.type) && allows(f.level, j.level) && j.salaryMax >= f.pay
      );
    })
    .sort((a, b) => (f.sort === "salary" ? b.salaryMax - a.salaryMax : f.sort === "title" ? a.title.localeCompare(b.title) : b.createdAt.localeCompare(a.createdAt)));
}

export const pay = (j: Pick<Job, "salaryMin" | "salaryMax">) => `${money(j.salaryMin / 1000)}k to ${money(j.salaryMax / 1000)}k`;
export const jobHref = (id: string, seeded: Set<string>) => (seeded.has(id) ? `/jobs/${id}/` : `/jobs/view/?id=${encodeURIComponent(id)}`);
