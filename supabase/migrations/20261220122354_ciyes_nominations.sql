create table public.ciyes_nomination_settings (
 edition int primary key, accepting boolean not null
);
insert into public.ciyes_nomination_settings values (2027,true);
create table public.ciyes_nominations (
 id uuid primary key default gen_random_uuid(),
 edition int not null references public.ciyes_nomination_settings,
 created_at timestamptz not null default now(),
 submitted_at timestamptz,
 source_hash text not null,
 answers jsonb not null,
 files jsonb not null,
 review_status text not null default 'submitted' check(review_status in ('submitted','contacted','shortlisted','rejected')),
 notes text not null default ''
);
create index on public.ciyes_nominations(source_hash,created_at);
alter table public.ciyes_nomination_settings enable row level security;
alter table public.ciyes_nominations enable row level security;
revoke all on public.ciyes_nominations,public.ciyes_nomination_settings from public,anon,authenticated;
grant select,insert,update,delete on public.ciyes_nominations to service_role;
grant select,update on public.ciyes_nomination_settings to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('ciyes-evidence','ciyes-evidence',false,10485760,array['application/pdf','image/jpeg','image/png','image/webp']);

-- Check closure at the write boundary, including uploads already in progress.
create function public.guard_ciyes_nomination_window() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform 1 from public.ciyes_nomination_settings
    where edition = new.edition and accepting for share;
  if not found then raise exception 'Nominations closed' using errcode = 'P2027'; end if;
  return new;
end;
$$;
revoke execute on function public.guard_ciyes_nomination_window() from public, anon, authenticated;
create trigger ciyes_nomination_window before insert or update of submitted_at on public.ciyes_nominations
for each row execute function public.guard_ciyes_nomination_window();
