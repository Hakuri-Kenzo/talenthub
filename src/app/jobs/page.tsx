import type { Metadata } from "next";
import { Suspense } from "react";
import { JobBoard } from "@/components/job-board";
import { LoadingRows } from "@/components/ui/states";

export const metadata: Metadata = { title: "Jobs", description: "Filter by work, place, level, contract and pay." };

export default function Page() {
  return <div className="mx-auto max-w-7xl px-5 pt-8 md:px-8"><Suspense fallback={<LoadingRows />}><JobBoard /></Suspense></div>;
}
