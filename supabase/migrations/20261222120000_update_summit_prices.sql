-- Keep the stored Summit package prices aligned with the published early rates.
-- Late registration is selected at checkout from shared/summit.js.
update public.event_ticket_packages p
set price_xaf = case p.slug
  when 'regular' then 10000
  when 'vip' then 25000
end,
updated_at = now()
from public.event_ticket_events e
where p.event_id = e.id
  and e.slug = 'ciyes-summit-2027'
  and p.slug in ('regular', 'vip');
