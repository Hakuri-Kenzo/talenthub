import type { Metadata } from "next";
import { Suspense } from "react";
import { JobFromQuery } from "@/components/job-from-query";
import { LoadingRows } from "@/components/ui/states";

export const metadata: Metadata = { title: "Job" };

export default function Page() {
  return <Suspense fallback={<LoadingRows />}><JobFromQuery /></Suspense>;
}
