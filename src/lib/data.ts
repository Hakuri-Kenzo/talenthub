import { Collection } from "./collection";
import { Persisted } from "./persisted";
import { seedApplications, seedJobs } from "./seed";
import type { Application, Job, Profile } from "./types";

export const jobs = new Collection<Job>({ table: "jobs", storagePrefix: "talenthub", seed: seedJobs, orderBy: "createdAt", prerender: true });
export const applications = new Collection<Application>({ table: "applications", storagePrefix: "talenthub", seed: seedApplications, orderBy: "createdAt" });

export const EMPTY_PROFILE: Profile = { name: "", email: "", phone: "", headline: "", location: "", years: "", skills: [], about: "", link: "" };

export const savedJobs = new Persisted<string[]>("talenthub:saved", []);
export const profile = new Persisted<Profile>("talenthub:profile", EMPTY_PROFILE);
/** This visitor's own applications, so they can follow them without an account. */
export const myApplications = new Persisted<Application[]>("talenthub:my-applications", []);
