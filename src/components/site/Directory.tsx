import { useEffect, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { categoriesQuery, PAGE_SIZE, toolsListQuery, type SortOption, type ToolFilters } from "@/lib/tools";
import { parsePricingList, PRICING_META, PRICING_TYPES, type PricingType } from "@/lib/pricing";
import { Container, SampleDataNotice } from "./Section";
import { ToolGrid } from "./ToolCard";
import { cn } from "@/lib/utils";

export type DirectorySearch = { q: string; category: string; pricing: string; sort: SortOption; page: number };

export function filtersFromSearch(s: DirectorySearch, overrides: Partial<ToolFilters> = {}): ToolFilters {
  return { q: s.q, category: s.category, pricing: parsePricingList(s.pricing), sort: s.sort, page: s.page, ...overrides };
}

export function Directory({
  search,
  filters,
  onChange,
  showCategory = true,
  allPricingLabel = "All pricing",
}: {
  search: DirectorySearch;
  filters?: ToolFilters;
  onChange: (next: Partial<DirectorySearch>) => void;
  showCategory?: boolean;
  allPricingLabel?: string;
}) {
  const f = filters ?? filtersFromSearch(search);
  const { data } = useSuspenseQuery(toolsListQuery(f));
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const [q, setQ] = useState(search.q);
  useEffect(() => setQ(search.q), [search.q]);

  const selected = parsePricingList(search.pricing);
  const togglePricing = (p: PricingType) => {
    const next = selected.includes(p) ? selected.filter((x) => x !== p) : [...selected, p];
    onChange({ pricing: next.join(","), page: 1 });
  };
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const page = Math.min(Math.max(1, search.page), pages);
  const hasFilters = !!(search.q || (showCategory && search.category) || search.pricing);

  return (
    <Container className="py-10">
      <div className="space-y-4 rounded-2xl border border-border bg-card/60 p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
          <form
            role="search"
            onSubmit={(e) => { e.preventDefault(); onChange({ q: q.trim(), page: 1 }); }}
            className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 focus-within:border-primary/60"
          >
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search tools"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, use or tag…"
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-hidden placeholder:text-muted-foreground"
            />
          </form>
          {showCategory && (
            <select
              aria-label="Category"
              value={search.category}
              onChange={(e) => onChange({ category: e.target.value, page: 1 })}
              className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
            >
              <option value="">All categories</option>
              {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          )}
          <select
            aria-label="Sort by"
            value={search.sort}
            onChange={(e) => onChange({ sort: e.target.value as SortOption, page: 1 })}
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm"
          >
            <option value="popular">Most popular</option>
            <option value="newest">Newest</option>
            <option value="az">Alphabetical (A–Z)</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="size-4 text-muted-foreground" aria-hidden="true" />
          <button
            onClick={() => onChange({ pricing: "", page: 1 })}
            aria-pressed={selected.length === 0}
            className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors aria-pressed:border-foreground/40 aria-pressed:text-foreground"
          >
            {allPricingLabel}
          </button>
          {PRICING_TYPES.map((p) => (
            <button
              key={p}
              onClick={() => togglePricing(p)}
              aria-pressed={selected.includes(p)}
              title={PRICING_META[p].description}
              className={cn(
                "rounded-full border px-3 py-1 text-xs transition-colors",
                selected.includes(p) ? PRICING_META[p].tone : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              {PRICING_META[p].label}
            </button>
          ))}
        </div>
      </div>

      <div className="my-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm text-muted-foreground">
        <p aria-live="polite">{data.total} {data.total === 1 ? "tool" : "tools"} found</p>
        {hasFilters && (
          <button onClick={() => onChange({ q: "", category: showCategory ? "" : search.category, pricing: "", page: 1 })} className="inline-flex items-center gap-1 hover:text-foreground">
            <X className="size-3.5" /> Clear filters
          </button>
        )}
      </div>

      {data.tools.length > 0 ? (
        <ToolGrid tools={data.tools} cats={cats} />
      ) : (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="font-medium">No tools match these filters</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a broader search or remove a filter.</p>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3 text-sm">
          <button disabled={page <= 1} onClick={() => onChange({ page: page - 1 })} className="rounded-lg border border-border px-3 py-2 disabled:opacity-40">Previous</button>
          <span className="text-muted-foreground">Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => onChange({ page: page + 1 })} className="rounded-lg border border-border px-3 py-2 disabled:opacity-40">Next</button>
        </nav>
      )}

      <div className="mt-10"><SampleDataNotice /></div>
    </Container>
  );
}

export function parseDirectorySearch(s: Record<string, unknown>): DirectorySearch {
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const sort = s["sort"];
  const page = Number(s["page"]);
  return {
    q: str(s["q"]),
    category: str(s["category"]),
    pricing: str(s["pricing"]),
    sort: sort === "newest" || sort === "az" ? sort : "popular",
    page: Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1,
  };
}
