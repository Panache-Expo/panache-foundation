create table public.agrihack_2027 (
  id uuid primary key,
  team text not null,
  members text[] not null check (cardinality(members) between 4 and 5),
  email text not null,
  phone text not null,
  track text not null,
  idea text not null,
  amount_xaf integer not null default 25000 check (amount_xaf = 25000),
  campay_reference text unique,
  payment_link text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
alter table public.agrihack_2027 enable row level security;
revoke all on public.agrihack_2027 from public, anon, authenticated;
grant select, insert, update on public.agrihack_2027 to service_role;
