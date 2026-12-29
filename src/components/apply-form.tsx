"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { profile } from "@/lib/data";
import { useForm } from "@/lib/form";
import { apply } from "@/lib/hiring";
import { usePersisted } from "@/lib/persisted";
import { checkPerson, splitSkills } from "@/lib/person";
import { hasBackend } from "@/lib/supabase";
import type { Job } from "@/lib/types";
import { PersonFields, type PersonValues } from "./person-fields";
import { Button, ButtonLink } from "./ui/button";
import { Field, FormFailure, inputClass } from "./ui/field";

export function ApplyForm({ job, onClose }: { job: Job; onClose: () => void }) {
  const saved = usePersisted(profile);
  const [keep, setKeep] = useState(true);
  const [sent, setSent] = useState(false);
  const form = useForm<PersonValues>({ ...saved, skills: saved.skills.join(", "), message: "" }, (v) => ({
    ...checkPerson(v),
    ...(v.message.trim().length < 20 && { message: "Write at least 20 characters. A sentence or two is enough." }),
    ...(v.message.length > 3000 && { message: "Keep this under 3,000 characters." }),
  }));

  if (sent)
    return (
      <div role="status">
        <motion.div initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="grid size-14 place-items-center bg-accent text-white"><Send className="size-7" aria-hidden /></motion.div>
        <h3 className="mt-5 text-3xl">Application saved</h3>
        <p className="mt-3 max-w-md text-muted">{hasBackend ? `${job.company} can see it now.` : `This is a demo, so nothing is sent to ${job.company}, which is fictional. Open the recruiter workspace to move your own application along.`}</p>
        <div className="mt-6 flex flex-wrap gap-3"><ButtonLink href="/applications/">Follow it</ButtonLink><Button look="outline" onClick={onClose}>Close</Button></div>
      </div>
    );

  return (
    <form noValidate className="space-y-5" onSubmit={form.submit(async (v) => {
      const person = { name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), headline: v.headline.trim(), location: v.location.trim(), skills: splitSkills(v.skills), about: v.about.trim(), link: v.link.trim() };
      await apply(job, { jobId: job.id, ...person, years: Number(v.years), message: v.message.trim() });
      if (keep) profile.set({ ...person, years: v.years.trim() });
      setSent(true);
    })}>
      <PersonFields form={form} />
      <Field {...form.field("message")} label={`Why ${job.company}?`}>
        <textarea {...form.field("message").control} rows={5} className={inputClass} value={form.values.message} onChange={(e) => form.set("message", e.target.value)} />
      </Field>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5"><input type="checkbox" className="size-5 accent-accent" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> Keep these details for next time</label>
      <FormFailure message={form.failure} />
      <div className="flex justify-end gap-3"><Button look="outline" onClick={onClose}>Cancel</Button><Button type="submit" busy={form.busy}>Send application</Button></div>
    </form>
  );
}
