create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  timezone text not null default 'UTC',
  daily_available_minutes integer not null default 60 check (daily_available_minutes between 15 and 720),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null,
  current_level text,
  target_outcome text,
  start_date date not null default current_date,
  target_deadline date,
  status text not null default 'active' check (status in ('draft','active','paused','completed','cancelled')),
  progress_percentage integer not null default 0 check (progress_percentage between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  version integer not null default 1,
  roadmap_data jsonb not null,
  ai_generated boolean not null default false,
  created_at timestamptz not null default now(),
  unique(goal_id, version)
);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  roadmap_id uuid references public.roadmaps(id) on delete set null,
  title text not null,
  description text,
  sequence_number integer not null,
  target_date date,
  status text not null default 'pending' check (status in ('pending','in_progress','completed','cancelled')),
  completed_at timestamptz
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  milestone_id uuid references public.milestones(id) on delete set null,
  title text not null,
  description text,
  scheduled_date date not null,
  estimated_minutes integer not null check (estimated_minutes between 1 and 720),
  priority text not null default 'medium' check (priority in ('low','medium','high','critical')),
  difficulty text not null default 'normal' check (difficulty in ('easy','normal','difficult')),
  xp_reward integer not null default 20 check (xp_reward >= 0),
  status text not null default 'pending' check (status in ('pending','in_progress','completed','skipped','cancelled')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  planned_minutes integer not null default 0 check (planned_minutes >= 0),
  completed_minutes integer not null default 0 check (completed_minutes >= 0),
  completion_percentage integer not null default 0 check (completion_percentage between 0 and 100),
  status text not null default 'planned' check (status in ('planned','complete','partial','missed')),
  created_at timestamptz not null default now(),
  unique(user_id, log_date)
);

create table public.missed_day_reasons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null,
  reason_category text not null,
  explanation text,
  created_at timestamptz not null default now()
);

create table public.recovery_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  missed_date date not null,
  previous_schedule jsonb not null,
  new_schedule jsonb not null,
  ai_summary text,
  deadline_preserved boolean not null default true,
  status text not null default 'applied' check (status in ('draft','applied','undone')),
  created_at timestamptz not null default now()
);

create table public.xp_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  event_type text not null,
  xp_amount integer not null,
  description text,
  created_at timestamptz not null default now(),
  unique(user_id, task_id, event_type)
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null,
  icon text,
  xp_reward integer not null default 0,
  condition_type text not null,
  condition_value integer not null
);

create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique(user_id, achievement_id)
);

create table public.streaks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_completed_date date,
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  notification_type text not null,
  is_read boolean not null default false,
  scheduled_at timestamptz,
  created_at timestamptz not null default now()
);

create index goals_user_status_idx on public.goals(user_id, status);
create index roadmaps_goal_version_idx on public.roadmaps(goal_id, version);
create index milestones_goal_sequence_idx on public.milestones(goal_id, sequence_number);
create index tasks_user_date_idx on public.tasks(user_id, scheduled_date);
create index tasks_goal_status_idx on public.tasks(goal_id, status);
create index xp_transactions_user_created_idx on public.xp_transactions(user_id, created_at desc);
create index notifications_user_unread_idx on public.notifications(user_id, is_read);

alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.roadmaps enable row level security;
alter table public.milestones enable row level security;
alter table public.tasks enable row level security;
alter table public.daily_logs enable row level security;
alter table public.missed_day_reasons enable row level security;
alter table public.recovery_plans enable row level security;
alter table public.xp_transactions enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.streaks enable row level security;
alter table public.notifications enable row level security;

create policy "profiles_owner" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "goals_owner" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "roadmaps_goal_owner" on public.roadmaps for all using (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = auth.uid())) with check (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = auth.uid()));
create policy "milestones_goal_owner" on public.milestones for all using (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = auth.uid())) with check (exists (select 1 from public.goals g where g.id = goal_id and g.user_id = auth.uid()));
create policy "tasks_owner" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "daily_logs_owner" on public.daily_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "missed_reasons_owner" on public.missed_day_reasons for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "recovery_owner" on public.recovery_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "xp_owner" on public.xp_transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "achievements_read" on public.achievements for select using (true);
create policy "user_achievements_owner" on public.user_achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "streak_owner" on public.streaks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notifications_owner" on public.notifications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1));
  insert into public.streaks (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users for each row execute procedure public.handle_new_user();

insert into public.achievements (name, description, icon, xp_reward, condition_type, condition_value) values
('First Step','Complete your first task','footprints',50,'tasks_completed',1),
('Week Warrior','Maintain a 7-day streak','flame',100,'streak_days',7),
('Mission Ready','Complete 10 tasks','target',100,'tasks_completed',10),
('XP Collector','Earn 5,000 lifetime XP','zap',200,'lifetime_xp',5000),
('Momentum','Complete 5 tasks in one day','trophy',150,'tasks_per_day',5),
('High Achiever','Complete 50 missions','award',500,'missions_completed',50)
on conflict (name) do nothing;

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, endpoint)
);

create index push_subscriptions_user_idx on public.push_subscriptions(user_id);
alter table public.push_subscriptions enable row level security;
create policy "push_subscriptions_owner" on public.push_subscriptions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table public.ai_configurations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  mode text not null default 'rule' check (mode in ('rule','free','gemini','local')),
  encrypted_gemini_key text,
  key_hint text,
  local_base_url text,
  local_model text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.ai_configurations enable row level security;
create policy "ai_configurations_owner" on public.ai_configurations for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
