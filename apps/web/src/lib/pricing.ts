export const pricing = {
  currency: "KES",
  triagePriceMinor: 0,
  consultationFromPriceMinor: null,
  scanPriceRangeMinor: null,
} as const;

export function formatPrice(priceMinor: number | null): string {
  if (priceMinor === null) return "Price to be confirmed";
  if (priceMinor === 0) return "Free";

  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: pricing.currency,
    maximumFractionDigits: 2,
  }).format(priceMinor / 100);
}

export const consultationPriceLabel = formatPrice(pricing.consultationFromPriceMinor);
