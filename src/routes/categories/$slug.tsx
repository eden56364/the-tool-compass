import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { categoriesQuery, toolsListQuery } from "@/lib/tools";
import { Container, PageHero } from "@/components/site/Section";
import { Directory, parseDirectorySearch, filtersFromSearch } from "@/components/site/Directory";


export const Route = createFileRoute("/categories/$slug")({
  validateSearch: (s: Record<string, unknown>) => parseDirectorySearch(s),
  loaderDeps: ({ search }) => search,
  loader: async ({ context, params, deps }) => {
    const cats = await context.queryClient.ensureQueryData(categoriesQuery());
    const category = cats.find((c) => c.slug === params.slug);
    if (!category) throw notFound();
    await context.queryClient.ensureQueryData(toolsListQuery(filtersFromSearch({ ...deps, category: params.slug })));
    return { name: category.name, description: category.description };
  },
  head: ({ params, loaderData }) => {
    const title = loaderData ? `Best ${loaderData.name} AI tools — ToolVault` : "Category — ToolVault";
    const desc = loaderData ? `${loaderData.description} Compare pricing and find free options.` : "AI tools by category.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `/categories/${params.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
      links: [{ rel: "canonical", href: `/categories/${params.slug}` }],
    };
  },
  component: CategoryPage,
  notFoundComponent: () => (
    <Container className="py-24 text-center">
      <h1 className="text-2xl font-semibold">Category not found</h1>
      <Link to="/categories" className="mt-4 inline-block text-primary">Browse all categories</Link>
    </Container>
  ),
  errorComponent: () => (
    <Container className="py-24 text-center"><p>Couldn't load this category.</p></Container>
  ),
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const category = cats.find((c) => c.slug === slug);
  const full = { ...search, category: slug };
  return (
    <>
      <PageHero eyebrow="Category" title={category?.name ?? slug} description={category?.description ?? ""} />
      <Directory
        search={full}
        showCategory={false}
        onChange={({ category: _c, ...next }) => navigate({ to: ".", search: (prev) => ({ ...prev, ...next }) })}
      />
    </>
  );
}
