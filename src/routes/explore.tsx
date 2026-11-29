import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { categoriesQuery, toolsListQuery } from "@/lib/tools";
import { parsePricingList } from "@/lib/pricing";
import { PageHero } from "@/components/site/Section";
import { Directory } from "@/components/site/Directory";

const schema = z.object({
  q: fallback(z.string(), "").default(""),
  category: fallback(z.string(), "").default(""),
  pricing: fallback(z.string(), "").default(""),
  sort: fallback(z.enum(["popular", "newest", "az"]), "popular").default("popular"),
  page: fallback(z.number(), 1).default(1),
});

export const Route = createFileRoute("/explore")({
  validateSearch: zodValidator(schema),
  head: () => ({
    meta: [
      { title: "Explore AI tools — ToolVault" },
      { name: "description", content: "Search and filter the ToolVault directory of AI tools by category, pricing and popularity." },
      { property: "og:title", content: "Explore AI tools — ToolVault" },
      { property: "og:description", content: "Search and filter AI tools by category, pricing and popularity." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/explore" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/explore" }],
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(
        toolsListQuery({ q: deps.q, category: deps.category, pricing: parsePricingList(deps.pricing), sort: deps.sort, page: deps.page }),
      ),
      context.queryClient.ensureQueryData(categoriesQuery()),
    ]),
  component: Explore,
});

function Explore() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <>
      <PageHero eyebrow="Directory" title="Explore AI tools" description="Search the full directory, then narrow it down by category, pricing and sort order." />
      <Directory search={search} onChange={(next) => navigate({ to: ".", search: (prev) => ({ ...prev, ...next }) })} />
    </>
  );
}
