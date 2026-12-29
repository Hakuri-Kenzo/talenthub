"use client";

import type { useForm } from "@/lib/form";
import { Field, inputClass } from "./ui/field";

export interface PersonValues {
  name: string; email: string; phone: string; headline: string; location: string; years: string; skills: string; about: string; link: string; message: string;
}

/** Shared by the profile page and the application form, so they never drift apart. */
export function PersonFields({ form }: { form: ReturnType<typeof useForm<PersonValues>> }) {
  const v = form.values;
  const input = (key: keyof PersonValues, label: string, extra: { type?: string; auto?: string; hint?: string; mode?: "numeric" } = {}) => (
    <Field {...form.field(key)} label={label} hint={extra.hint}>
      <input {...form.field(key).control} type={extra.type ?? "text"} autoComplete={extra.auto ?? "off"} inputMode={extra.mode} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value)} />
    </Field>
  );
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {input("name", "Full name", { auto: "name" })}
        {input("email", "Email", { type: "email", auto: "email" })}
        {input("phone", "Phone (optional)", { type: "tel", auto: "tel" })}
        {input("location", "Where you live (optional)")}
      </div>
      <div className="grid gap-5 sm:grid-cols-[1fr_9rem]">
        {input("headline", "What you do", { hint: "Such as: Data analyst in retail" })}
        {input("years", "Years working", { mode: "numeric" })}
      </div>
      {input("skills", "Skills", { hint: "Separate them with commas." })}
      {input("link", "Link to your CV or portfolio (optional)", { type: "url" })}
    </>
  );
}
