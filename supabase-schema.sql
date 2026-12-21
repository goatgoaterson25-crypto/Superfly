-- SUPERFLI schema — paste into the Supabase SQL editor, then enable Realtime
-- for gifts and comments (Database → Replication).

create table if not exists videos (
  src text primary key,
  source text,
  query text,
  ok boolean default true,
  created_at timestamptz default now()
);

create table if not exists likes (
  id uuid default gen_random_uuid() primary key,
  video_idx int,
  video_src text not null,
  user_hash text not null,
  created_at timestamptz default now(),
  unique (video_src, user_hash)
);

create table if not exists comments (
  id text primary key,
  body text not null,
  user_hash text not null,
  created_at timestamptz default now()
);

create table if not exists gifts (
  id text primary key,
  emoji text,
  coins int,
  cost_usd numeric,
  type text,
  vendor text,
  sender_hash text,
  recipient_hash text,
  status text,
  door_dash_verified boolean default false,
  created_at timestamptz default now()
);

create table if not exists anon_users (
  user_hash text primary key,
  coins int default 250,
  created_at timestamptz default now()
);

create index if not exists likes_user_hash_idx on likes (user_hash);
create index if not exists gifts_recipient_idx on gifts (recipient_hash, status);
create index if not exists comments_created_idx on comments (created_at desc);

alter table videos enable row level security;
alter table likes enable row level security;
alter table comments enable row level security;
alter table gifts enable row level security;
alter table anon_users enable row level security;

drop policy if exists videos_all on videos;
create policy videos_all on videos for all using (true) with check (true);

drop policy if exists likes_all on likes;
create policy likes_all on likes for all using (true) with check (true);

drop policy if exists comments_all on comments;
create policy comments_all on comments for all using (true) with check (true);

drop policy if exists gifts_all on gifts;
create policy gifts_all on gifts for all using (true) with check (true);

drop policy if exists anon_users_all on anon_users;
create policy anon_users_all on anon_users for all using (true) with check (true);

-- Realtime: alter publication supabase_realtime add table gifts, comments;
