export const summit = "ciyes-summit-2027";
export const summitLocation = {
  en: "Douala, Cameroon · April 2027",
  fr: "Douala, Cameroun · Avril 2027",
};
export const prices = {
  regular: { early: 10000, late: 25000 },
  vip: { early: 25000, late: 45000 },
};
export const tiers = Object.keys(prices);
export function available(settings, tier) {
  return tiers.includes(tier) &&
    settings &&
    ((!settings.event_date && !settings.day4) ||
      (settings.event_date &&
        settings.day4 > settings.event_date &&
        settings.venue?.trim())) &&
    !settings.closed_tiers?.includes(tier) &&
    ["early", "late"].includes(settings.phase)
    ? prices[tier][settings.phase]
    : 0;
}
export function dayOf(event, date = new Date()) {
  const today = date.toLocaleDateString("sv-SE", { timeZone: "Africa/Douala" });
  return today === event.event_date ? 3 : today === event.day4 ? 4 : null;
}
