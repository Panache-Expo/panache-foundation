alter table public.event_ticket_events
 alter column event_date drop not null,
 add column day4 date,
 add column phase text not null default 'upcoming' check (phase in ('upcoming','early','late','closed')),
 add column closed_tiers text[] not null default '{}',
 add constraint event_dates_required check (
 (slug <> 'ciyes-summit-2027' and event_date is not null) or
 (slug = 'ciyes-summit-2027' and (phase in ('upcoming','closed') or
 (event_date is not null and day4 is not null and day4 > event_date and trim(venue) <> ''))));
alter table public.event_ticket_orders add column email_claim timestamptz;
alter table public.event_ticket_checkins add column summit_day smallint check(summit_day in (3,4));
create unique index summit_entry_once on public.event_ticket_checkins(ticket_id,summit_day) where summit_day is not null;
insert into public.event_ticket_events(slug,title,short_title,event_date_label,venue,brand)
 values ('ciyes-summit-2027','CIYES Summit 2027','CIYES Summit 2027','To be confirmed','','cyes');
insert into public.event_ticket_packages(event_id,slug,name,price_xaf,admit_count,sort_order)
select e.id,p.* from public.event_ticket_events e cross join (values
 ('regular','Regular Delegate Pass',10000,1,1),('vip','VIP Delegate Pass',25000,1,2)
) p where e.slug='ciyes-summit-2027';
create function public.summit_totals() returns table(tier text,paid bigint,pending bigint,revenue bigint,day3 bigint,day4 bigint)
language sql stable security invoker set search_path=public as $$
select p.slug,count(*) filter(where o.status='completed'),count(*) filter(where o.status='pending'),
coalesce(sum(o.amount_xaf) filter(where o.status='completed'),0),
count(c3.id),count(c4.id)
from event_ticket_packages p join event_ticket_events e on p.event_id=e.id
left join event_ticket_orders o on o.package_id=p.id
left join event_tickets t on t.order_id=o.id
left join event_ticket_checkins c3 on c3.ticket_id=t.id and c3.summit_day=3
left join event_ticket_checkins c4 on c4.ticket_id=t.id and c4.summit_day=4
where e.slug='ciyes-summit-2027' group by p.slug
$$;
revoke all on function public.summit_totals() from public, anon, authenticated;
grant execute on function public.summit_totals() to service_role;
