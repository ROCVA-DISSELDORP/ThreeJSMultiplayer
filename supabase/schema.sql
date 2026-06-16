-- Tabel 1: players
create table if not exists public.players (
  id text primary key,
  name text not null,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Tabel 2: messages
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  player_id text not null references public.players(id) on delete cascade,
  text text not null,
  created_at timestamptz not null default now()
);

-- Handige index om chat snel op tijd te lezen
create index if not exists idx_messages_created_at on public.messages(created_at desc);
