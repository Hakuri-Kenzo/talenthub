"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState } from "react";
import { savedJobs } from "@/lib/data";
import { usePersisted } from "@/lib/persisted";
import { buttonClass } from "./ui/button";
import { Dialog } from "./ui/dialog";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const saved = usePersisted(savedJobs).length;
  const links = [
    { href: "/jobs/", label: "Jobs" },
    { href: "/saved/", label: saved ? `Saved (${saved})` : "Saved" },
    { href: "/applications/", label: "Applications" },
    { href: "/profile/", label: "Profile" },
  ];
  const current = (href: string) => (pathname.startsWith(href) ? ("page" as const) : undefined);
  return (
    <header className="border-b-4 border-ink">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="text-[1.7rem] font-black tracking-[-0.055em]">Talent<span className="bg-accent px-1 text-white">Hub</span></Link>
        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {links.map((l) => <Link key={l.href} href={l.href} aria-current={current(l.href)} className="py-3 font-medium underline-offset-8 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-accent aria-[current=page]:decoration-2">{l.label}</Link>)}
          <Link href="/recruiter/" className={buttonClass("outline", true)}>For recruiters</Link>
        </nav>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="-mr-2 grid size-11 cursor-pointer place-items-center md:hidden"><Menu className="size-6" aria-hidden /></button>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Menu" side>
        <ul className="text-3xl font-extrabold tracking-tight">
          {[...links, { href: "/recruiter/", label: "For recruiters" }].map((l) => <li key={l.href} className="border-b border-line"><Link href={l.href} onClick={() => setOpen(false)} className="block py-4">{l.label}</Link></li>)}
        </ul>
      </Dialog>
    </header>
  );
}
