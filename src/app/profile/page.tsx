import type { Metadata } from "next";
import { ProfileEditor } from "@/components/profile-editor";

export const metadata: Metadata = { title: "Your profile" };

export default function Page() {
  return <div className="mx-auto max-w-7xl px-5 pt-8 md:px-8"><ProfileEditor /></div>;
}
