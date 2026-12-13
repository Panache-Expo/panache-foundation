alter table public.event_ticket_events drop constraint event_dates_required,
 add constraint event_dates_required check (
 (slug <> 'ciyes-summit-2027' and event_date is not null) or
 (slug = 'ciyes-summit-2027' and (
 (event_date is null and day4 is null) or
 (event_date is not null and day4 is not null and day4 > event_date and trim(venue) <> ''))));
update public.event_ticket_events set phase='early', updated_at=now()
where slug='ciyes-summit-2027' and phase='upcoming';
