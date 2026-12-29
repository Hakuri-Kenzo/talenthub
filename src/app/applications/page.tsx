import type { Metadata } from "next";
import { MyApplications } from "@/components/my-applications";

export const metadata: Metadata = { title: "Your applications" };

export default function Page() {
  return <div className="mx-auto max-w-4xl px-5 pt-8 md:px-8"><h1 className="text-5xl font-black tracking-[-0.055em] md:text-7xl">Your applications</h1><p className="mb-9 mt-3 text-muted">Sent from this browser.</p><MyApplications /></div>;
}
