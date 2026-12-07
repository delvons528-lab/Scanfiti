import { describe, expect, it } from "vitest";
import { consultationPriceLabel, formatPrice, pricing } from "@/lib/pricing";

describe("pricing configuration", () => {
  it("shows a confirmation message when a configured price is null", () => {
    expect(pricing.consultationFromPriceMinor).toBeNull();
    expect(consultationPriceLabel).toBe("Price to be confirmed");
    expect(formatPrice(pricing.scanPriceRangeMinor)).toBe("Price to be confirmed");
  });

  it("shows free services without rendering KES 0", () => {
    expect(formatPrice(pricing.triagePriceMinor)).toBe("Free");
    expect(formatPrice(pricing.triagePriceMinor)).not.toContain("KES 0");
  });
});
