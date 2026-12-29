export const FIELDS = ["Engineering", "Data", "Design", "Marketing", "Operations", "Support"] as const;
export const MODES = ["Remote", "Hybrid", "On-site"] as const;
export const TYPES = ["Full-time", "Part-time", "Contract", "Internship"] as const;
export const LEVELS = ["Entry", "Mid", "Senior", "Lead"] as const;
export const JOB_STATUSES = ["Open", "Closed", "Draft"] as const;

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  field: (typeof FIELDS)[number];
  mode: (typeof MODES)[number];
  type: (typeof TYPES)[number];
  level: (typeof LEVELS)[number];
  /** US dollars a year, full-time equivalent. */
  salaryMin: number;
  salaryMax: number;
  summary: string;
  description: string;
  duties: string[];
  needs: string[];
  skills: string[];
  status: (typeof JOB_STATUSES)[number];
  createdAt: string;
}

/** The steps a recruiter moves someone through, in order. */
export const STAGES = ["Applied", "Screening", "Interview", "Offer", "Hired"] as const;
export const ENDINGS = ["Declined", "Withdrawn"] as const;
export type Stage = (typeof STAGES)[number] | (typeof ENDINGS)[number];

export interface StageChange {
  stage: Stage;
  at: string;
}

export interface Profile {
  name: string;
  email: string;
  phone: string;
  headline: string;
  location: string;
  years: string;
  skills: string[];
  about: string;
  link: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  name: string;
  email: string;
  phone: string;
  headline: string;
  location: string;
  years: number;
  skills: string[];
  about: string;
  link: string;
  message: string;
  stage: Stage;
  history: StageChange[];
  /** Only recruiters see this. */
  privateNote: string;
  createdAt: string;
}
