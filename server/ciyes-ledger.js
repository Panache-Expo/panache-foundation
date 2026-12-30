// Keep the short receipt searchable even when the provider truncates descriptions.
export function ledgerLine(
  reference,
  product,
  amount,
  business = "",
  phone = "",
) {
  const label = business
    .replace(/[^\p{L}\p{N} &’'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 24);
  const suffix = phone.replace(/\D/g, "").slice(-4);
  return [
    reference,
    product,
    amount + " XAF",
    label,
    suffix && "WA ****" + suffix,
  ]
    .filter(Boolean)
    .join(" | ");
}
