-- Project Vitality: initial schema.
-- Every table is owned by one user (user_id = auth.uid()) and protected by Row Level Security.
-- The anon key in the browser can only ever read and write the signed-in user's rows.

create extension if not exists pgcrypto;

-- Helper: standard owner columns + RLS policies for a table.
create or replace function public._vitality_owned(tbl text) returns void
language plpgsql as $$
begin
  execute format('alter table public.%I enable row level security', tbl);
  execute format('alter table public.%I force row level security', tbl);
  execute format('create policy "%1$s_select_own" on public.%1$I for select to authenticated using ((select auth.uid()) = user_id)', tbl);
  execute format('create policy "%1$s_insert_own" on public.%1$I for insert to authenticated with check ((select auth.uid()) = user_id)', tbl);
  execute format('create policy "%1$s_update_own" on public.%1$I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', tbl);
  execute format('create policy "%1$s_delete_own" on public.%1$I for delete to authenticated using ((select auth.uid()) = user_id)', tbl);
  execute format('create index if not exists %1$s_user_idx on public.%1$I (user_id)', tbl);
end $$;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  first_name text not null default '' check (char_length(first_name) <= 80),
  birth_year int,
  age int not null default 26 check (age between 16 and 90),
  sex text not null default 'male' check (sex in ('male','female')),
  height_cm numeric(5,1) not null default 188 check (height_cm between 130 and 230),
  start_weight_kg numeric(5,1) not null default 110 check (start_weight_kg between 40 and 300),
  body_type text not null default '',
  country text not null default 'South Africa',
  currency text not null default 'ZAR',
  units text not null default 'metric',
  language text not null default 'English',
  activity_level text not null default 'moderate' check (activity_level in ('sedentary','light','moderate','very','athlete')),
  experience text not null default 'intermediate' check (experience in ('beginner','intermediate','advanced')),
  equipment text not null default 'full_gym' check (equipment in ('full_gym','home_dumbbells','bodyweight')),
  training_days int not null default 4 check (training_days between 1 and 7),
  session_minutes int not null default 60 check (session_minutes between 10 and 240),
  injuries text not null default '',
  food_preferences text not null default '',
  dietary_restrictions text not null default '',
  sleep_hours numeric(4,2) not null default 7,
  exercise_frequency int not null default 3,
  onboarded boolean not null default false,
  avatar_url text
);
select public._vitality_owned('profiles');

create table public.user_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  primary_goal text not null default '',
  secondary_goal text not null default '',
  third_goal text not null default '',
  target_weight_kg numeric(5,1) not null default 100,
  milestones numeric[] not null default '{110,105,100,95}',
  daily_steps int not null default 8000 check (daily_steps between 1000 and 30000),
  deficit_kcal int not null default 400 check (deficit_kcal between 0 and 500),
  protein_g_per_kg numeric(3,1) not null default 1.8 check (protein_g_per_kg between 1.2 and 2.5),
  water_ml int not null default 3000,
  calorie_override int check (calorie_override between 1200 and 6000),
  protein_override int
);
select public._vitality_owned('user_goals');

create table public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  performance_enabled boolean not null default false,
  performance_consent_at timestamptz,
  show_wellness_on_home boolean not null default false,
  performance_lock boolean not null default true,
  photo_consent_at timestamptz,
  notifications jsonb not null default '{}',
  reminder_times jsonb not null default '{}',
  ai_enabled boolean not null default false
);
select public._vitality_owned('user_preferences');

create table public.weight_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  weight_kg numeric(5,1) not null check (weight_kg between 40 and 300),
  note text
);
select public._vitality_owned('weight_entries');

create table public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  waist_navel_cm numeric(5,1) check (waist_navel_cm between 40 and 250),
  waist_narrow_cm numeric(5,1),
  hip_cm numeric(5,1),
  neck_cm numeric(5,1),
  chest_cm numeric(5,1),
  arm_cm numeric(5,1),
  body_fat_pct numeric(4,1) check (body_fat_pct between 2 and 70),
  body_fat_method text check (body_fat_method in ('manual','navy_estimate'))
);
select public._vitality_owned('body_measurements');

create table public.progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  view text not null check (view in ('front','side','back')),
  storage_path text not null,
  note text
);
select public._vitality_owned('progress_photos');

-- User's own foods and corrections. Built-in South African foods ship with the app code.
create table public.food_database (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  category text not null default 'other',
  kcal_100g numeric(6,1) not null check (kcal_100g between 0 and 1000),
  protein_100g numeric(5,1) not null default 0,
  carbs_100g numeric(5,1) not null default 0,
  fat_100g numeric(5,1) not null default 0,
  fibre_100g numeric(5,1) not null default 0,
  serving_g numeric(6,1) not null default 100 check (serving_g > 0),
  serving_label text not null default '100 g',
  price_zar_per_kg numeric(8,2),
  estimated boolean not null default false
);
select public._vitality_owned('food_database');

create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  name text not null,
  slot text not null check (slot in ('breakfast','lunch','dinner','snack')),
  items jsonb not null default '[]',
  favourite boolean not null default true
);
select public._vitality_owned('meals');

create table public.meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  slot text not null check (slot in ('breakfast','lunch','dinner','snack')),
  food_id text not null,
  food_name text not null,
  grams numeric(7,1) not null check (grams > 0 and grams <= 3000),
  kcal numeric(7,1) not null,
  protein_g numeric(6,1) not null,
  carbs_g numeric(6,1) not null,
  fat_g numeric(6,1) not null,
  fibre_g numeric(6,1) not null default 0,
  logged_at timestamptz not null default now()
);
select public._vitality_owned('meal_entries');
create index meal_entries_date_idx on public.meal_entries (user_id, date);

-- Generated plan days (the exercise library ships with the app code).
create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  name text not null,
  programme text not null,
  day_index int not null,
  focus text not null default '',
  exercises jsonb not null default '[]',
  estimated_minutes int not null default 45,
  active boolean not null default true
);
select public._vitality_owned('workouts');

-- Optional reference table so the exercise library can also live in the database.
create table public.exercises (
  id text primary key,
  name text not null,
  muscles text[] not null default '{}',
  equipment text[] not null default '{}',
  difficulty text not null,
  pattern text not null,
  instructions text[] not null default '{}',
  default_sets int not null,
  default_reps text not null,
  rest_s int not null,
  video_url text
);
alter table public.exercises enable row level security;
create policy "exercises_read_all" on public.exercises for select to authenticated using (true);

create table public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  workout_id uuid references public.workouts(id) on delete set null,
  name text not null,
  started_at timestamptz not null,
  ended_at timestamptz,
  paused_ms bigint not null default 0,
  status text not null check (status in ('active','paused','completed','cancelled')),
  pain_reported boolean not null default false,
  recovery_rating int check (recovery_rating between 1 and 5),
  date date not null
);
select public._vitality_owned('workout_sessions');

create table public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  session_id uuid not null references public.workout_sessions(id) on delete cascade,
  exercise_id text not null,
  set_index int not null,
  weight_kg numeric(6,2) not null default 0 check (weight_kg between 0 and 500),
  reps int not null check (reps between 0 and 300),
  completed boolean not null default true,
  rpe numeric(3,1),
  date date not null
);
select public._vitality_owned('workout_sets');

create table public.activity_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  type text not null,
  steps int check (steps between 0 and 100000),
  minutes int check (minutes between 0 and 600),
  intensity text,
  kcal int,
  resting_hr int check (resting_hr between 30 and 120)
);
select public._vitality_owned('activity_entries');

create table public.sleep_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  hours numeric(4,2) not null check (hours between 0 and 16),
  quality int not null check (quality between 1 and 5),
  stress int not null check (stress between 1 and 5),
  fatigue int not null check (fatigue between 1 and 5),
  energy int not null check (energy between 1 and 5),
  rest_day boolean not null default false
);
select public._vitality_owned('sleep_entries');

-- SENSITIVE: sexual-health self-reports. Owner-only RLS, no views, no joins exposed to other roles.
create table public.wellness_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  libido int check (libido between 1 and 5),
  morning_erections int check (morning_erections between 0 and 7),
  erection_quality int check (erection_quality between 1 and 5),
  confidence int check (confidence between 1 and 5),
  energy int check (energy between 1 and 5),
  stress int check (stress between 1 and 5),
  sleep int check (sleep between 1 and 5),
  satisfaction int check (satisfaction between 1 and 5),
  persistent_difficulty boolean not null default false,
  note text check (char_length(note) <= 2000)
);
select public._vitality_owned('wellness_entries');
revoke all on public.wellness_entries from anon;

create table public.pelvic_floor_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  routine text not null check (routine in ('beginner','intermediate','relaxation')),
  minutes int not null check (minutes between 0 and 60),
  discomfort boolean not null default false
);
select public._vitality_owned('pelvic_floor_sessions');
revoke all on public.pelvic_floor_sessions from anon;

create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  water_ml int not null default 0 check (water_ml between 0 and 15000),
  checklist jsonb not null default '{}',
  unique (user_id, date)
);
select public._vitality_owned('daily_logs');

create table public.lab_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  date date not null,
  test text not null,
  value text not null,
  unit text not null default '',
  reference_range text not null default '',
  clinician_note text not null default ''
);
select public._vitality_owned('lab_results');

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  kind text not null,
  time text not null,
  enabled boolean not null default false
);
select public._vitality_owned('reminders');

drop function public._vitality_owned(text);

-- Private photo bucket: each user can only touch files under their own user-id folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('progress-photos', 'progress-photos', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "photos_select_own" on storage.objects for select to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "photos_delete_own" on storage.objects for delete to authenticated
  using (bucket_id = 'progress-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Self-service account deletion (POPIA right to erasure). Cascades to every table above.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
