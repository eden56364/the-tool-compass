import { describe, expect, it } from "vitest";
import { freeAvailabilityText, isFreeToUse, parsePricingList, PRICING_META } from "@/lib/pricing";

describe("pricing classification", () => {
  it("never treats a free trial as free to use", () => {
    expect(isFreeToUse("free_trial")).toBe(false);
    expect(freeAvailabilityText("free_trial")).toMatch(/^No/);
    expect(PRICING_META.free_trial.label.toLowerCase()).not.toBe("completely free");
  });
  it("paid tools are not free", () => {
    expect(isFreeToUse("paid")).toBe(false);
  });
  it("completely free, free tier and open source are free to use", () => {
    expect(isFreeToUse("completely_free")).toBe(true);
    expect(isFreeToUse("free_tier")).toBe(true);
    expect(isFreeToUse("open_source")).toBe(true);
  });
  it("ignores unknown pricing values from the URL", () => {
    expect(parsePricingList("free_tier,bogus,paid")).toEqual(["free_tier", "paid"]);
  });
});
