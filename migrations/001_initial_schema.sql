-- ── Bolão Copa 2026 — Schema Supabase ─────────────────────────────────────────
-- Rodar no SQL Editor do Supabase: https://app.supabase.com → SQL Editor

-- ── Profiles (extensão de auth.users) ──────────────────────────────────────────
create table if not exists profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  group_type   text not null check (group_type in ('entendedor', 'nao_entendedor')),
  is_admin     boolean not null default false,
  is_active    boolean not null default true,  -- desativar sem perder histórico
  created_at   timestamptz not null default now()
);

-- Trigger: criar profile automaticamente ao criar user no auth.users
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, display_name, group_type, is_admin)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', new.email),
    coalesce(new.raw_user_meta_data->>'group_type', 'nao_entendedor'),
    coalesce((new.raw_user_meta_data->>'is_admin')::boolean, false)
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ── Matches (todos os jogos da Copa 2026) ──────────────────────────────────────
create table if not exists matches (
  id              uuid primary key default gen_random_uuid(),
  external_id     integer unique,
  -- 'GROUP_1','GROUP_2','GROUP_3','R32','R16','QF','SF','THIRD','FINAL'
  round           text not null,
  -- grupo da fase de grupos (A, B, C ... L) — null em mata-mata
  group_name      text,
  stage           text not null check (stage in ('GROUP', 'KNOCKOUT')),
  match_date      timestamptz not null,
  home_team       text not null,
  away_team       text not null,
  -- código ISO 3166-1 alpha-2 minúsculo para flagcdn.com (br, ar, fr...)
  home_team_code  text not null,
  away_team_code  text not null,
  -- resultados (null até o jogo terminar)
  home_score      integer,
  away_score      integer,
  winner          text check (winner in ('HOME', 'AWAY', 'DRAW')),
  extra_time      boolean not null default false,
  penalties       boolean not null default false,
  penalty_winner  text check (penalty_winner in ('HOME', 'AWAY')),
  is_brazil_match boolean not null default false,
  status          text not null default 'SCHEDULED'
                  check (status in ('SCHEDULED', 'LIVE', 'FINISHED')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists matches_round_idx  on matches (round);
create index if not exists matches_status_idx on matches (status);
create index if not exists matches_date_idx   on matches (match_date);

-- ── Predictions (palpites de cada participante) ────────────────────────────────
create table if not exists predictions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references profiles(id) on delete cascade,
  match_id         uuid not null references matches(id) on delete cascade,
  home_score       integer not null check (home_score >= 0),
  away_score       integer not null check (away_score >= 0),
  -- mata-mata: como o jogo termina
  predicted_end    text check (predicted_end in ('NORMAL', 'EXTRA_TIME', 'PENALTIES')),
  -- mata-mata em pênaltis: quem vence
  predicted_winner text check (predicted_winner in ('HOME', 'AWAY')),
  -- preenchido após o jogo terminar
  points_earned    integer,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (user_id, match_id)
);

create index if not exists predictions_user_idx  on predictions (user_id);
create index if not exists predictions_match_idx on predictions (match_id);

-- ── Leaderboard Cache (reconstruída após cada resultado) ───────────────────────
create table if not exists leaderboard_cache (
  user_id           uuid primary key references profiles(id) on delete cascade,
  total_points      integer not null default 0,
  group_points      integer not null default 0,
  knockout_points   integer not null default 0,
  matches_predicted integer not null default 0,
  exact_scores      integer not null default 0,
  updated_at        timestamptz not null default now()
);

-- ── RLS Policies ───────────────────────────────────────────────────────────────

-- profiles: todos podem ler, só editar o próprio (admin edita via service role)
alter table profiles enable row level security;
drop policy if exists "profiles_select_all" on profiles;
drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_select_all" on profiles for select using (true);
create policy "profiles_update_own" on profiles for update using (auth.uid() = id);

-- matches: todos autenticados podem ler; escrita via service role
alter table matches enable row level security;
drop policy if exists "matches_select_auth" on matches;
create policy "matches_select_auth" on matches for select using (auth.role() = 'authenticated');

-- predictions: próprias sempre visíveis; dos outros só após kickoff
alter table predictions enable row level security;
drop policy if exists "predictions_own_always" on predictions;
drop policy if exists "predictions_others_after_kickoff" on predictions;
drop policy if exists "predictions_insert_own" on predictions;
drop policy if exists "predictions_update_own_before_kickoff" on predictions;

create policy "predictions_own_always" on predictions for select
  using (auth.uid() = user_id);

create policy "predictions_others_after_kickoff" on predictions for select
  using (
    auth.uid() != user_id
    and exists (
      select 1 from matches m
      where m.id = predictions.match_id
      and m.match_date <= now()
    )
  );

create policy "predictions_insert_own" on predictions for insert
  with check (auth.uid() = user_id);

create policy "predictions_update_own_before_kickoff" on predictions for update
  using (
    auth.uid() = user_id
    and exists (
      select 1 from matches m
      where m.id = predictions.match_id
      and m.match_date > now()
    )
  );

-- leaderboard_cache: todos autenticados podem ler
alter table leaderboard_cache enable row level security;
drop policy if exists "leaderboard_select_auth" on leaderboard_cache;
create policy "leaderboard_select_auth" on leaderboard_cache for select
  using (auth.role() = 'authenticated');
