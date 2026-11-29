import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, Plus } from "lucide-react";
import type { ToolCardData } from "@/lib/tools";
import { PricingBadge, SampleBadge } from "./PricingBadge";
import { ToolLogo } from "./ToolLogo";
import { useCompare } from "./compare";

export function categoryName(slug: string, cats?: { slug: string; name: string }[]) {
  return cats?.find((c) => c.slug === slug)?.name ?? slug.replace(/-/g, " ");
}

export function ToolCard({ tool, categoryLabel }: { tool: ToolCardData; categoryLabel?: string }) {
  const { has, toggle } = useCompare();
  const inCompare = has(tool.slug);
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow">
      <div className="flex items-start gap-3">
        <ToolLogo src={tool.logo_url} name={tool.name} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">
            <Link to="/tools/$slug" params={{ slug: tool.slug }} className="after:absolute after:inset-0 after:rounded-2xl">
              {tool.name}
            </Link>
          </h3>
          <p className="truncate text-xs capitalize text-muted-foreground">{categoryLabel ?? tool.category_slug.replace(/-/g, " ")}</p>
        </div>
        <PricingBadge type={tool.pricing_type} />
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{tool.tagline}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {tool.tags.slice(0, 3).map((t) => (
          <span key={t} className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">#{t}</span>
        ))}
        {tool.is_sample && <SampleBadge />}
      </div>
      <div className="relative z-10 mt-auto flex items-center justify-between gap-2 pt-4">
        <button
          type="button"
          onClick={() => toggle(tool.slug)}
          aria-pressed={inCompare}
          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground aria-pressed:border-primary/60 aria-pressed:text-primary"
        >
          {inCompare ? <Check className="size-3.5" /> : <Plus className="size-3.5" />} Compare
        </button>
        <a
          href={tool.website_url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-electric"
        >
          Visit website <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </article>
  );
}

export function ToolGrid({ tools, cats }: { tools: ToolCardData[]; cats?: { slug: string; name: string }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((t) => (
        <ToolCard key={t.id} tool={t} categoryLabel={categoryName(t.category_slug, cats)} />
      ))}
    </div>
  );
}
