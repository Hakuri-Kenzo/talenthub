# TalentHub

A job marketplace where every listing shows its pay. Candidates search, apply with one profile and follow each application. Recruiters run hiring from a drag-and-drop board.

**Live demo:** https://talenthub-iota.vercel.app

This is a portfolio project. The companies, jobs and people are fictional, and applications are not sent to anyone.

## Features

- Search by title, skill, company or place, with filters for work, mode, level, contract and pay, all kept in the page address
- On wide screens, jobs open beside the list. On phones, each job has its own page
- A profile that prefills applications and shows how many of a job's skills you have
- Application tracking with dates for each stage, and the option to withdraw
- Saved jobs, without an account
- Recruiter pipeline: drag cards between stages, or use a menu with keyboard or touch
- Candidate details with skill match, history and private notes
- Job posting with drafts, closing, editing and deletion, and an overview of how far people get

## Stack

Next.js 16 (App Router, static export), TypeScript, Tailwind CSS 4, Framer Motion, Lucide, Supabase (optional), Playwright.

## Run it locally

Needs Node.js 20.9 or later.

```zsh
git clone https://github.com/Hakuri-Kenzo/talenthub.git
cd talenthub
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are needed: the demo keeps its data in your browser.

On a laptop with 8 GB of memory, run one project's dev server at a time.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run check` | Lint, type check and production build |
| `npm run preview` | Serve the finished build from `out/` |
| `npm test` | Browser tests against the build (first time: `npx playwright install chromium`) |
| `npm run seed:sql` | Rebuild `supabase/seed.sql` from the sample data |

## How it is organised

```
src/app          pages
src/components   interface, with recruiter/ and shared ui/
src/lib          data layer, hiring rules, search, forms, sample data
supabase         schema, applicant functions, access rules and seed data
tests            browser tests
```

The profile page and the application form share one set of fields and one validator, so they cannot drift apart. With Supabase connected, a trigger writes each stage change to the history, and column permissions stop recruiters from rewriting what a candidate sent.

## Connect Supabase (optional)

Demo mode needs no backend. To share data between visitors and require staff to sign in:

1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/migrations/0001_schema.sql`, then `supabase/seed.sql`.
3. Under Authentication, turn off public sign-ups, then add a user for yourself.
4. Make that user staff by running this with the user's ID:
   ```sql
   insert into public.staff (user_id) values ('PASTE-USER-ID');
   ```
5. Copy `.env.example` to `.env.local` and add the project URL and the **publishable (anon)** key. Never use the secret or `service_role` key in this app.
6. For the live site, add the same two variables in Vercel under Settings, Environment Variables, then redeploy.

Applicants never read the applications table. They can apply, track and withdraw through three functions that need the application's random ID and matching email. Private notes are only ever returned to people in the `staff` table.

## Deploy

The build is a folder of static files (`out/`), so any static host works.

- **Vercel (used for the live demo):** import the repository. `vercel.json` sets the framework and security headers. Every push to `main` redeploys.
- **Netlify:** build command `npm run build`, publish directory `out`.
- **Cloudflare Pages:** build command `npm run build`, output directory `out`.
- **GitHub Pages:** set `NEXT_PUBLIC_BASE_PATH=/talenthub` when building, then publish `out`.

Vercel's free Hobby plan is for personal, non-commercial use. A site built for a paying client needs a paid Vercel plan or another host. Free Supabase projects pause after a period without activity and can be resumed from the dashboard.

## Limits of the demo

- CVs are added as a link. File upload would need Supabase Storage with private buckets and virus scanning.
- No emails are sent when a stage changes.
- The recruiter workspace covers every company. Separate logins per company would need a company column on the staff table and matching rules.
- Before collecting real applications, add a privacy notice and a deletion routine that meet the law where you operate.

## Look after it

- Update packages monthly with `npm outdated` and `npm update`, then run `npm run check && npm test`.
- Keep TypeScript on 6.0 until `eslint-config-next` supports 7.
- Sample jobs live in `src/lib/seed.ts`. Run `npm run seed:sql` after changing them.
