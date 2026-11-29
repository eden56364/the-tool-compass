import { PRICING_META, type PricingType } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function PricingBadge({ type, long = false, className }: { type: PricingType; long?: boolean; className?: string }) {
  const meta = PRICING_META[type];
  return (
    <span
      title={meta.description}
      className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap", meta.tone, className)}
    >
      {long ? meta.label : meta.short}
    </span>
  );
}

export function SampleBadge() {
  return (
    <span
      title="Sample entry used to demonstrate the directory. Verify details on the official website."
      className="inline-flex items-center rounded-full border border-dashed border-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground"
    >
      Sample
    </span>
  );
}
