import type { Metadata } from "next";
import { Workspace } from "@/components/recruiter/workspace";

export const metadata: Metadata = { title: "Recruiter workspace", robots: { index: false } };

export default function Page() {
  return <div className="mx-auto max-w-7xl px-5 pt-8 md:px-8"><h1 className="mb-7 text-5xl font-black tracking-[-0.055em]">Recruiter workspace</h1><Workspace /></div>;
}
