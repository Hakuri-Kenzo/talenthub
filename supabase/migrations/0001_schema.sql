-- TalentHub database. Run once in the Supabase SQL editor, then run seed.sql.

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

-- Who counts as staff. Security definer lets policies read the staff table
-- without exposing it to visitors.
create function public.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff where user_id = (select auth.uid())) $$;

alter table public.staff enable row level security;  -- no policies: unreachable through the API
grant execute on function public.is_staff() to anon, authenticated;

create table public.jobs (
  id text primary key check (id ~ '^[a-z0-9_-]{1,120}$'),
  title text not null check (char_length(title) between 3 and 120),
  company text not null check (char_length(company) between 2 and 120),
  location text not null,
  field text not null check (field in ('Engineering', 'Data', 'Design', 'Marketing', 'Operations', 'Support')),
  mode text not null check (mode in ('Remote', 'Hybrid', 'On-site')),
  type text not null check (type in ('Full-time', 'Part-time', 'Contract', 'Internship')),
  level text not null check (level in ('Entry', 'Mid', 'Senior', 'Lead')),
  salary_min integer not null check (salary_min > 0),
  salary_max integer not null check (salary_max >= salary_min),
  summary text not null,
  description text not null default '',
  duties text[] not null default '{}',
  needs text[] not null default '{}',
  skills text[] not null default '{}',
  status text not null default 'Open' check (status in ('Open', 'Closed', 'Draft')),
  created_at timestamptz not null default now()
);

create table public.applications (
  id text primary key default gen_random_uuid()::text,
  job_id text not null,         -- kept as text so applications survive a deleted job
  job_title text not null,
  company text not null,
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone text not null default '' check (char_length(phone) <= 30),
  headline text not null check (char_length(headline) between 3 and 160),
  location text not null default '' check (char_length(location) <= 120),
  years smallint not null check (years between 0 and 99),
  skills text[] not null default '{}' check (cardinality(skills) <= 20),
  about text not null default '' check (char_length(about) <= 4000),
  link text not null default '' check (link = '' or link ~ '^https?://' and char_length(link) <= 500),
  message text not null check (char_length(message) between 20 and 3000),
  stage text not null default 'Applied' check (stage in ('Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Declined', 'Withdrawn')),
  history jsonb not null default '[]',
  private_note text not null default '' check (char_length(private_note) <= 2000),
  created_at timestamptz not null default now()
);
create index applications_by_job on public.applications (job_id, stage);
-- One live application per person per job.
create unique index one_application_each on public.applications (job_id, lower(email)) where (stage <> 'Withdrawn');

alter table public.jobs enable row level security;
alter table public.applications enable row level security;

create policy "Anyone sees published jobs" on public.jobs for select using (status <> 'Draft' or public.is_staff());
create policy "Staff post jobs" on public.jobs for insert to authenticated with check (public.is_staff());
create policy "Staff edit jobs" on public.jobs for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "Staff delete jobs" on public.jobs for delete to authenticated using (public.is_staff());
create policy "Staff read applications" on public.applications for select to authenticated using (public.is_staff());
create policy "Staff edit applications" on public.applications for update to authenticated using (public.is_staff()) with check (public.is_staff());

grant select on public.jobs to anon, authenticated;
grant insert, update, delete on public.jobs to authenticated;
grant select on public.applications to authenticated;
-- Recruiters move people and write notes. They cannot rewrite what someone sent.
grant update (stage, private_note) on public.applications to authenticated;

create function public.record_stage() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.stage = 'Withdrawn' and new.stage <> 'Withdrawn' then
    raise exception 'This person withdrew. They would need to apply again.';
  end if;
  if tg_op = 'INSERT' and jsonb_array_length(new.history) = 0 or tg_op = 'UPDATE' and new.stage <> old.stage then
    new.history := new.history || jsonb_build_object('stage', new.stage, 'at', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'));
  end if;
  return new;
end $$;
create trigger record_stage before insert or update on public.applications for each row execute function public.record_stage();

-- Applicants never read the table. These three functions are all they can do.

create function public.apply_to_job(p_job text, p_person jsonb)
returns public.applications
language plpgsql security definer set search_path = ''
as $$
declare
  post public.jobs;
  made public.applications;
begin
  select * into post from public.jobs where id = p_job and status = 'Open';
  if not found then raise exception 'This job has closed and no longer takes applications.'; end if;
  insert into public.applications (job_id, job_title, company, name, email, phone, headline, location, years, skills, about, link, message)
  values (post.id, post.title, post.company, trim(p_person->>'name'), trim(p_person->>'email'), coalesce(p_person->>'phone', ''), trim(p_person->>'headline'),
          coalesce(p_person->>'location', ''), (p_person->>'years')::smallint,
          array(select jsonb_array_elements_text(coalesce(p_person->'skills', '[]'))), coalesce(p_person->>'about', ''), coalesce(p_person->>'link', ''), trim(p_person->>'message'))
  returning * into made;
  return made;
exception when unique_violation then
  raise exception 'Someone with this email has already applied for this job.';
end $$;

create function public.track_application(p_id text, p_email text)
returns table (stage text, history jsonb)
language sql stable security definer set search_path = ''
as $$ select a.stage, a.history from public.applications a where a.id = p_id and lower(a.email) = lower(trim(p_email)) $$;

create function public.withdraw_application(p_id text, p_email text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.applications set stage = 'Withdrawn'
  where id = p_id and lower(email) = lower(trim(p_email)) and stage not in ('Hired', 'Declined', 'Withdrawn');
  if not found then raise exception 'This application can no longer be withdrawn.'; end if;
end $$;

revoke execute on function public.apply_to_job(text, jsonb), public.track_application(text, text), public.withdraw_application(text, text) from public;
grant execute on function public.apply_to_job(text, jsonb), public.track_application(text, text), public.withdraw_application(text, text) to anon, authenticated;
