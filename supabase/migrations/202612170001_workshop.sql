create table public.workshop_responses (
  id uuid primary key,
  received_at timestamptz not null default now(),
  submitted_at timestamptz not null,
  task text not null check (task in ('amIn','amOut','pmIn','vote','pmOut')),
  name text not null, email text not null, org text, profession text, mode text,
  vote1 smallint, vote2 smallint, vote3 smallint,
  q1 smallint, q2 smallint, q3 smallint, q4 smallint, q5 smallint, q6 smallint, q7 smallint, q8 smallint, q9 smallint, q10 smallint, q11 smallint, q12 smallint, q13 smallint, q14 smallint, q15 smallint, q16 smallint, q17 smallint, q18 smallint, q19 smallint, q20 smallint, q21 smallint, q22 smallint, q23 smallint, q24 smallint, q25 smallint, q26 smallint, q27 smallint, q28 smallint, q29 smallint, q30 smallint, q31 smallint,
  comment text, national_id text,
  sheets_status text not null default 'off' check (sheets_status in ('off','pending','confirmed','unconfirmed'))
);
alter table public.workshop_responses enable row level security;
revoke all on public.workshop_responses from public,anon,authenticated;
grant insert,select,update on public.workshop_responses to service_role;
create index workshop_responses_task_time on public.workshop_responses(task,submitted_at);
create table public.workshop_tests (
  id uuid primary key,
  received_at timestamptz not null default now(),
  submitted_at timestamptz not null,
  task text not null check (task in ('TEST_amIn','TEST_amOut','TEST_pmIn','TEST_vote','TEST_pmOut','TEST_SERVER')),
  name text not null, email text not null, org text, profession text, mode text,
  vote1 smallint, vote2 smallint, vote3 smallint,
  q1 smallint, q2 smallint, q3 smallint, q4 smallint, q5 smallint, q6 smallint, q7 smallint, q8 smallint, q9 smallint, q10 smallint, q11 smallint, q12 smallint, q13 smallint, q14 smallint, q15 smallint, q16 smallint, q17 smallint, q18 smallint, q19 smallint, q20 smallint, q21 smallint, q22 smallint, q23 smallint, q24 smallint, q25 smallint, q26 smallint, q27 smallint, q28 smallint, q29 smallint, q30 smallint, q31 smallint,
  comment text, national_id text check (national_id is null),
  sheets_status text not null default 'off' check (sheets_status in ('off','pending','confirmed','unconfirmed'))
);
alter table public.workshop_tests enable row level security;
revoke all on public.workshop_tests from public,anon,authenticated;
grant insert,select,update on public.workshop_tests to service_role;
create index workshop_tests_task_time on public.workshop_tests(task,submitted_at);
