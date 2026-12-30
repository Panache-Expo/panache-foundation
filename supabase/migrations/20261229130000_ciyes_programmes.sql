create policy "CIYES 2027 registrations use the server" on public.competition_applications
as restrictive for insert to anon, authenticated
with check (competition_slug not in ('ciyes-2027-pitch','ciyes-2027-workshop','ciyes-2027-ambassadors'));
