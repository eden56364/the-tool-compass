export const PRICING_TYPES = [
  "completely_free",
  "free_tier",
  "open_source",
  "free_trial",
  "paid",
] as const;

export type PricingType = (typeof PRICING_TYPES)[number];

export const PRICING_META: Record<
  PricingType,
  { label: string; short: string; description: string; tone: string }
> = {
  completely_free: {
    label: "Completely free",
    short: "Free",
    description: "No paid plan needed to use the core product.",
    tone: "border-success/30 bg-success/10 text-success",
  },
  free_tier: {
    label: "Free tier available",
    short: "Free tier",
    description: "A permanent free plan exists, with paid upgrades.",
    tone: "border-electric/30 bg-electric/10 text-electric",
  },
  open_source: {
    label: "Open source",
    short: "Open source",
    description: "Source or model weights are published; can often be self-hosted.",
    tone: "border-primary/30 bg-primary/10 text-primary",
  },
  free_trial: {
    label: "Free trial only",
    short: "Trial only",
    description: "Time-limited trial. Not free to keep using.",
    tone: "border-warning/30 bg-warning/10 text-warning",
  },
  paid: {
    label: "Paid",
    short: "Paid",
    description: "Requires a paid plan to use.",
    tone: "border-border bg-muted text-muted-foreground",
  },
};

/** Pricing types that let someone keep using the tool without paying. Trials never count. */
export const FREE_TO_USE: readonly PricingType[] = ["completely_free", "free_tier", "open_source"];

export function isFreeToUse(type: PricingType): boolean {
  return FREE_TO_USE.includes(type);
}

export function freeAvailabilityText(type: PricingType): string {
  switch (type) {
    case "completely_free":
      return "Yes — completely free";
    case "open_source":
      return "Yes — open source";
    case "free_tier":
      return "Yes — limited free plan";
    case "free_trial":
      return "No — time-limited trial only";
    case "paid":
      return "No";
  }
}

export function parsePricingList(value: string | undefined): PricingType[] {
  if (!value) return [];
  return value
    .split(",")
    .filter((v): v is PricingType => (PRICING_TYPES as readonly string[]).includes(v));
}
