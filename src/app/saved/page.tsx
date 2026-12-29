import type { Metadata } from "next";
import { SavedJobs } from "@/components/saved-jobs";

export const metadata: Metadata = { title: "Saved jobs" };

export default function Page() {
  return <div className="mx-auto max-w-3xl px-5 pt-8 md:px-8"><h1 className="mb-8 text-5xl font-black tracking-[-0.055em] md:text-7xl">Saved jobs</h1><SavedJobs /></div>;
}
