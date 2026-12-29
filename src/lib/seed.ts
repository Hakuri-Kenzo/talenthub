import type { Application, Job, Stage, StageChange } from "./types";

export const COMPANIES: Record<string, { color: string; about: string }> = {
  Fernweg: { color: "#0f6e5c", about: "Route planning for rail travel across borders. 60 people, mostly remote." },
  "Halden Bank": { color: "#1f3a93", about: "A mutual bank serving small businesses since 1911. 900 people." },
  Kitewood: { color: "#8a4b08", about: "Flat-pack furniture designed to be repaired. 140 people and two workshops." },
  "Nimbus Clinic": { color: "#7a2a8c", about: "Booking and records software for rural clinics. 45 people." },
  Papertrail: { color: "#b3261e", about: "Tools that help newsrooms check facts and sources. 30 people." },
  Solvei: { color: "#a06a00", about: "Shared solar for apartment blocks. 210 people in four countries." },
};

type Entry = [title: string, company: string, location: string, field: Job["field"], mode: Job["mode"], type: Job["type"], level: Job["level"], min: number, max: number, daysAgo: number, summary: string, skills: string[], duties: string[], needs: string[]];

const entries: Entry[] = [
  ["Data Quality Analyst", "Halden Bank", "Oslo, Norway", "Data", "Hybrid", "Full-time", "Mid", 58000, 72000, 1, "Find out why two reports disagree, then make sure they never do again.", ["Excel", "SQL", "Data quality", "Power BI", "Documentation"], ["Own the checks that run on customer and payment data each night", "Trace mismatches to their source and agree a fix with the team that owns it", "Write up each rule so a new colleague can follow it"], ["Two or more years working with messy business data", "Strong Excel and working SQL", "Patience with people as well as spreadsheets"]],
  ["Frontend Engineer", "Fernweg", "Berlin, Germany", "Engineering", "Remote", "Full-time", "Mid", 70000, 92000, 0, "Build the screens that get people from Lisbon to Riga by train.", ["React", "TypeScript", "CSS", "Accessibility", "Testing"], ["Build search and booking screens used on slow phones and slower trains", "Keep the site fast, and prove it with measurements", "Review designs early and suggest simpler ones"], ["Three years or so of React and TypeScript in production", "Care for accessibility and small file sizes", "Comfort working in writing across time zones"]],
  ["Product Designer", "Nimbus Clinic", "Remote, worldwide", "Design", "Remote", "Full-time", "Senior", 78000, 98000, 3, "Design for a nurse with one hand free and a patchy connection.", ["Figma", "User research", "Prototyping", "Design systems"], ["Visit clinics, by video or in person, every month", "Turn what you see into flows and working prototypes", "Look after our small design system"], ["A portfolio that shows how you reached a decision", "Experience designing for people under pressure", "Clear written English"]],
  ["Customer Support Specialist", "Solvei", "Porto, Portugal", "Support", "On-site", "Full-time", "Entry", 26000, 32000, 2, "Explain solar bills in plain words, by phone, chat and email.", ["Customer service", "Writing", "Portuguese", "Zendesk"], ["Answer residents and building managers", "Spot repeated questions and fix the page that causes them", "Hand over technical faults with everything the engineer needs"], ["Fluent Portuguese and good English", "Some experience helping customers", "No solar knowledge needed, we teach it"]],
  ["Backend Engineer", "Papertrail", "Remote, Europe", "Engineering", "Remote", "Full-time", "Senior", 85000, 110000, 5, "Search a hundred million articles in under half a second.", ["Python", "PostgreSQL", "Search", "AWS", "Testing"], ["Run and improve our search and matching services", "Design schemas and queries that stay fast as archives grow", "Share the on-call rota, one week in six"], ["Deep experience with Postgres", "Python in production", "You have made something slow fast, and can tell the story"]],
  ["Marketing Manager", "Kitewood", "Leeds, United Kingdom", "Marketing", "Hybrid", "Full-time", "Lead", 62000, 76000, 6, "Persuade people to buy one good chair instead of three.", ["Campaigns", "Copywriting", "Email", "Analytics", "Budgeting"], ["Plan and run four campaigns a year", "Lead a team of three", "Report what worked in one page, with numbers"], ["Experience running campaigns from idea to results", "You write well and edit yourself", "Managed people before, or ready to start"]],
  ["Data Analyst Intern", "Solvei", "Porto, Portugal", "Data", "Hybrid", "Internship", "Entry", 18000, 20000, 4, "Six paid months learning how rooftops become numbers.", ["Excel", "Python", "Charts"], ["Clean and chart weekly output from 1,200 roofs", "Help automate one manual report", "Present your findings at the end of your stay"], ["Studying or recently finished", "Curious, careful and happy in Excel"]],
  ["Warehouse Operations Lead", "Kitewood", "Leeds, United Kingdom", "Operations", "On-site", "Full-time", "Lead", 48000, 56000, 9, "Get repairs and returns moving as smoothly as new orders.", ["Logistics", "Team leadership", "Inventory", "Safety"], ["Lead a shift of fourteen", "Redesign the returns area with the people who work in it", "Own stock accuracy"], ["Experience leading a warehouse team", "Forklift licence, or willing to get one", "Early starts do not scare you"]],
  ["QA Engineer", "Fernweg", "Remote, Europe", "Engineering", "Remote", "Contract", "Mid", 64000, 80000, 8, "Break the booking flow before the summer rush does.", ["Playwright", "TypeScript", "Test planning", "Accessibility"], ["Write browser tests for search, seats and payment", "Set up a test plan the whole team can run", "Six months, with a good chance of staying"], ["Hands-on Playwright or Cypress", "You explain bugs so well they fix themselves"]],
  ["Content Designer", "Halden Bank", "Remote, Norway", "Design", "Remote", "Part-time", "Mid", 54000, 66000, 11, "Rewrite the letters nobody understands.", ["Writing", "User research", "Accessibility", "Figma"], ["Rewrite forms and letters with legal and support colleagues", "Test every rewrite with real customers", "Three days a week, on days you choose"], ["Samples showing before and after", "Fluent Norwegian and English"]],
  ["Junior Web Developer", "Papertrail", "Lisbon, Portugal", "Engineering", "Hybrid", "Full-time", "Entry", 34000, 42000, 7, "Your first two years, next to people who review kindly.", ["JavaScript", "React", "HTML", "CSS", "Git"], ["Ship small features from your first week", "Pair with a senior developer twice a week", "Fix the bugs reporters actually complain about"], ["Projects you can show and explain", "Solid HTML, CSS and JavaScript", "No degree required"]],
  ["Clinic Onboarding Coordinator", "Nimbus Clinic", "Kathmandu, Nepal", "Operations", "Hybrid", "Full-time", "Mid", 24000, 32000, 1, "Bring forty clinics from paper to screen, one Tuesday at a time.", ["Training", "Project coordination", "Nepali", "Excel"], ["Plan each move with clinic staff", "Train nurses and reception teams on site", "Clean and import patient lists with our data team"], ["Fluent Nepali and good English", "Experience training people who are short of time", "Happy to travel about one week in four"]],
  ["SQL Reporting Contractor", "Solvei", "Remote, worldwide", "Data", "Remote", "Contract", "Senior", 82000, 96000, 13, "Three months to replace eleven spreadsheets with one good report.", ["SQL", "Power BI", "Data modelling", "Documentation"], ["Map what each spreadsheet is really for", "Build and document the replacement", "Hand it over to the team"], ["You have done this before", "Excellent SQL"]],
  ["Social Media Editor", "Papertrail", "Remote, Europe", "Marketing", "Remote", "Part-time", "Entry", 30000, 38000, 16, "Make careful journalism travel as fast as rumours.", ["Writing", "Video editing", "Social media"], ["Turn each fact-check into posts and short clips", "Answer readers", "Twenty hours a week"], ["You can cut a clear 40-second video", "Good judgement under time pressure"]],
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
/** Fixed dates keep the pre-built pages and the browser in agreement. */
const POSTED = Date.UTC(2026, 11, 29, 9);

export const seedJobs: Job[] = entries.map(([title, company, location, field, mode, type, level, salaryMin, salaryMax, daysAgo, summary, skills, duties, needs]) => ({
  id: slug(`${title} ${company}`),
  title, company, location, field, mode, type, level, salaryMin, salaryMax, summary, skills, duties, needs,
  description: COMPANIES[company].about,
  status: "Open",
  createdAt: new Date(POSTED - daysAgo * 86400000).toISOString(),
}));

const people: [name: string, headline: string, location: string, years: number, skills: string[], job: number, path: Stage[], daysAgo: number, message: string][] = [
  ["Aarav Shrestha", "Data analyst who enjoys the messy part", "Lalitpur, Nepal", 3, ["Excel", "SQL", "Data quality", "Documentation"], 0, ["Applied", "Screening", "Interview"], 9, "At my last job I built the nightly checks that caught duplicate invoices before they were paid."],
  ["Greta Holm", "Reporting analyst in insurance", "Bergen, Norway", 5, ["Excel", "SQL", "Power BI"], 0, ["Applied", "Screening"], 6, "I have spent five years reconciling claims data and would like to stop the problems earlier."],
  ["Tomas Vrba", "Finance graduate", "Brno, Czechia", 1, ["Excel", "Charts"], 0, ["Applied"], 1, "I am early in my career, but careful, and I learn quickly."],
  ["Noor Rahman", "Frontend developer", "Dhaka, Bangladesh", 4, ["React", "TypeScript", "Accessibility", "Testing"], 1, ["Applied", "Screening", "Interview", "Offer"], 15, "I rebuilt a ticketing site that now loads in under two seconds on 3G."],
  ["Lucie Martel", "Web developer and train enthusiast", "Lyon, France", 3, ["React", "TypeScript", "CSS"], 1, ["Applied"], 0, "I crossed Europe by rail twice using your site and kept notes on what could be better."],
  ["Diego Santos", "Developer moving from print design", "Porto, Portugal", 2, ["React", "CSS", "Figma"], 1, ["Applied", "Declined"], 12, "My background in layout helps me build what designers mean."],
  ["Hanae Ito", "Senior product designer", "Osaka, Japan", 8, ["Figma", "User research", "Prototyping", "Design systems"], 2, ["Applied", "Screening", "Interview"], 11, "I designed triage screens for an emergency department and learned to remove things."],
  ["Peter Osei", "Product designer", "Accra, Ghana", 5, ["Figma", "Prototyping"], 2, ["Applied", "Screening"], 5, "I have designed offline-first apps for field workers."],
  ["Marta Reis", "Support lead", "Porto, Portugal", 4, ["Customer service", "Writing", "Portuguese", "Zendesk"], 3, ["Applied", "Screening", "Interview", "Offer", "Hired"], 24, "I like the moment when someone says, oh, that makes sense."],
  ["Owen Clarke", "Shift supervisor", "Leeds, United Kingdom", 7, ["Logistics", "Team leadership", "Safety"], 7, ["Applied"], 2, "I lead a night shift of ten and halved our picking errors last year."],
  ["Sunita Gurung", "Clinic trainer", "Pokhara, Nepal", 6, ["Training", "Nepali", "Excel"], 11, ["Applied", "Screening"], 4, "I have trained staff in twelve health posts to use digital records."],
];

/** Dated back from today so the pipeline always looks current. */
export const seedApplications: Application[] = people.map(([name, headline, location, years, skills, job, path, daysAgo, message], i) => {
  const { id: jobId, title: jobTitle, company } = seedJobs[job];
  const start = Date.now() - daysAgo * 86400000 - i * 2400000;
  const step = path.length > 1 ? (daysAgo * 86400000 * 0.8) / (path.length - 1) : 0;
  const history: StageChange[] = path.map((stage, s) => ({ stage, at: new Date(start + s * step).toISOString() }));
  return {
    id: `sample-${String(i + 1).padStart(2, "0")}`,
    jobId, jobTitle, company, name,
    email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
    phone: "", headline, location, years, skills, about: "", link: "", message,
    stage: path[path.length - 1],
    history,
    privateNote: name === "Noor Rahman" ? "Strong portfolio review. Team agreed to offer." : "",
    createdAt: history[0].at,
  };
});
