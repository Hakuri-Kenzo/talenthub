import { isEmail, isPhone, type Errors } from "./form";
import type { Profile } from "./types";

export const isLink = (s: string) => /^https?:\/\/[^\s.]+\.\S+$/.test(s.trim());
export const splitSkills = (s: string) => [...new Map(s.split(",").map((x) => x.trim()).filter(Boolean).map((x) => [x.toLowerCase(), x])).values()].slice(0, 20);

export function checkPerson(v: Omit<Profile, "skills">): Errors<Omit<Profile, "skills">> {
  const e: Errors<Omit<Profile, "skills">> = {};
  if (v.name.trim().length < 2) e.name = "Enter your full name.";
  if (!isEmail(v.email)) e.email = "Enter an email address such as name@example.com.";
  if (v.phone && !isPhone(v.phone)) e.phone = "Enter at least 7 digits, or leave it blank.";
  if (v.headline.trim().length < 3) e.headline = "Say what you do in a few words.";
  if (!/^\d{1,2}$/.test(v.years.trim())) e.years = "Enter a number from 0 to 99.";
  if (v.link && !isLink(v.link)) e.link = "Enter a full link starting with https://, or leave it blank.";
  return e;
}
