-- The server validates roles, eligibility and deadlines before submission.
alter policy "CIYES 2027 registrations use the server"
on public.competition_applications
with check (competition_slug not like 'ciyes-2027-%');
