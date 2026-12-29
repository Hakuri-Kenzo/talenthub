"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_PROFILE, jobs, profile } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { useForm } from "@/lib/form";
import { matchSkills } from "@/lib/hiring";
import { usePersisted } from "@/lib/persisted";
import { checkPerson, splitSkills } from "@/lib/person";
import { JobRow } from "./job-row";
import { PersonFields, type PersonValues } from "./person-fields";
import { Button } from "./ui/button";
import { Field, FormFailure, inputClass } from "./ui/field";
import { LoadingRows } from "./ui/states";
import { toast } from "./ui/toast";

const never = () => () => {};

export function ProfileEditor() {
  // The profile lives in this browser, so wait for it before filling the form.
  const ready = useSyncExternalStore(never, () => true, () => false);
  const { skills } = usePersisted(profile);
  const { rows } = useCollection(jobs);
  const best = rows
    .filter((j) => j.status === "Open")
    .map((job) => ({ job, met: matchSkills(job.skills, skills).filter((s) => s.met).length }))
    .filter((m) => m.met > 0)
    .sort((a, b) => b.met / b.job.skills.length - a.met / a.job.skills.length)
    .slice(0, 4);
  return (
    <>
      <h1 className="text-5xl font-black tracking-[-0.055em] md:text-7xl">Your profile</h1>
      <p className="mb-9 mt-3 max-w-prose text-muted">Fill it in once and every application starts from here. It is kept in this browser until you apply for something.</p>
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.3fr_1fr]">
        {ready ? <Editor /> : <LoadingRows />}
        <section>
          <h2 className="border-b border-ink pb-3 text-2xl">Jobs that fit your skills</h2>
          {best.length ? best.map(({ job }) => <JobRow key={job.id} job={job} />) : <p className="py-5 text-muted">Save some skills and the closest jobs appear here. Try Excel, SQL or React.</p>}
        </section>
      </div>
    </>
  );
}

function Editor() {
  const saved = profile.get();
  const form = useForm<PersonValues>({ ...saved, skills: saved.skills.join(", "), message: "" }, checkPerson);
  return (
    <form noValidate className="space-y-5" onSubmit={form.submit((v) => {
      profile.set({ name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), headline: v.headline.trim(), location: v.location.trim(), years: v.years.trim(), skills: splitSkills(v.skills), about: v.about.trim(), link: v.link.trim() });
      toast("Profile saved");
    })}>
      <PersonFields form={form} />
      <Field {...form.field("about")} label="About you (optional)">
        <textarea {...form.field("about").control} rows={5} className={inputClass} value={form.values.about} onChange={(e) => form.set("about", e.target.value)} />
      </Field>
      <FormFailure message={form.failure} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" busy={form.busy}>Save profile</Button>
        <Button look="quiet" onClick={() => { profile.reset(); form.reset({ ...EMPTY_PROFILE, skills: "", message: "" }); toast("Profile cleared from this browser"); }}>Clear profile</Button>
      </div>
    </form>
  );
}
