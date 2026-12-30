// Pro plan: normally 9,450 XAF a month; early users pay 7,450. 3-month minimum;
// 6 months = 1 month free, 12 months = 3 months free (so you pay for 3, 5 or 9 months).
export const CIYES_PRO_NORMAL_MONTHLY_XAF = 9450;
export const CIYES_PRO_MONTHLY_XAF = 7450;
export const testerReceipt = (id) =>
  "CIYES-" + id.replace(/-/g, "").slice(0, 12).toUpperCase();
export const CIYES_PRO_PLANS = [
  { months: 3, freeMonths: 0, priceXaf: 22350, normalXaf: 28350 },
  { months: 6, freeMonths: 1, priceXaf: 37250, normalXaf: 47250 },
  { months: 12, freeMonths: 3, priceXaf: 67050, normalXaf: 85050 },
];
