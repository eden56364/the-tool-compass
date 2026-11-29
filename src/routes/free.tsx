import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { categoriesQuery, toolsListQuery } from "@/lib/tools";
import { FREE_TO_USE, PRICING_META, PRICING_TYPES, parsePricingList } from "@/lib/pricing";
import { Container, PageHero } from "@/components/site/Section";
import { Directory, filtersFromSearch, type DirectorySearch } from "@/components/site/Directory";

const schema = z.object({
  q: fallback(z.string(), "").default(""),
  category: fallback(z.string(), "").default(""),
  pricing: fallback(z.string(), "").default(""),
  sort: fallback(z.enum(["popular", "newest", "az"]), "popular").default("popular"),
  page: fallback(z.number(), 1).default(1),
});

function freeFilters(s: DirectorySearch) {
  const chosen = parsePricingList(s.pricing);
  return filtersFromSearch(s, { pricing: chosen.length ? chosen : [...FREE_TO_USE] });
}

export const Route = createFileRoute("/free")({
  validateSearch: zodValidator(schema),
  head: () => ({
    meta: [
      { title: "Free AI tools — completely free, free tier & open source | ToolVault" },
      { name: "description", content: "Find genuinely free AI tools. Filter by completely free, free tier, open source, free trial and paid — trials are never labelled as free." },
      { property: "og:title", content: "Free AI tools — ToolVault" },
      { property: "og:description", content: "Genuinely free AI tools, clearly labelled. Free trials are never called free." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/free" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/free" }],
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    Promise.all([context.queryClient.ensureQueryData(toolsListQuery(freeFilters(deps))), context.queryClient.ensureQueryData(categoriesQuery())]),
  component: FreePage,
});

function FreePage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <>
      <PageHero
        eyebrow="Free AI"
        title="Genuinely free AI tools"
        description="By default this page shows tools you can keep using without paying: completely free, free tier and open source. Use the filters to see trials and paid tools too."
      />
      <Container className="pt-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {PRICING_TYPES.map((p) => (
            <div key={p} className="rounded-xl border border-border bg-card p-4">
              <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${PRICING_META[p].tone}`}>{PRICING_META[p].label}</span>
              <p className="mt-2 text-sm text-muted-foreground">{PRICING_META[p].description}</p>
            </div>
          ))}
        </div>
      </Container>
      <Directory
        search={search}
        filters={freeFilters(search)}
        allPricingLabel="All free options"
        onChange={(next) => navigate({ to: ".", search: (prev) => ({ ...prev, ...next }) })}
      />
    </>
  );
}
