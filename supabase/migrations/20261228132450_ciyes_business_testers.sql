-- Test access precedes launch. Prepaid months start at public launch, never at checkout.
create table public.ciyes_tester_orders (
  id uuid primary key,
  waitlist_id uuid not null references public.ciyes_waitlist(id),
  business_name text not null check (char_length(business_name) between 2 and 60),
  months integer not null,
  amount_xaf integer not null,
  check ((months, amount_xaf) in ((3, 22350), (6, 37250), (12, 67050))),
  description text not null,
  external_reference text not null unique,
  campay_reference text unique,
  payment_link text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  check ((status = 'paid') = (paid_at is not null))
);
create unique index ciyes_tester_active on public.ciyes_tester_orders(waitlist_id)
  where status in ('pending', 'paid');

alter table public.ciyes_tester_orders enable row level security;
revoke all on public.ciyes_tester_orders from public, anon, authenticated;
grant select, insert, update on public.ciyes_tester_orders to service_role;
