import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { categoriesQuery } from "@/lib/tools";
import { Container, PageHero } from "@/components/site/Section";
import { CategoryIcon } from "@/components/site/CategoryIcon";

export const Route = createFileRoute("/categories/")({
  head: () => ({
    meta: [
      { title: "AI tool categories — ToolVault" },
      { name: "description", content: "Browse AI tools by category: chatbots, writing, image, video, audio, voice, coding, productivity, research, automation and more." },
      { property: "og:title", content: "AI tool categories — ToolVault" },
      { property: "og:description", content: "Browse AI tools across 15 categories." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/categories" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/categories" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(categoriesQuery()),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  return (
    <>
      <PageHero eyebrow="Categories" title="Every corner of AI" description="From conversation to code, find tools organised by what they help you do." />
      <Container className="grid gap-4 py-12 sm:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => (
          <Link key={c.slug} to="/categories/$slug" params={{ slug: c.slug }} className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-glow">
            <div className="grid size-11 place-items-center rounded-xl bg-primary/10">
              <CategoryIcon name={c.icon} className="size-5 text-primary" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">{c.name}</h2>
            <p className="mt-1 flex-1 text-sm text-muted-foreground">{c.description}</p>
            <p className="mt-4 inline-flex items-center gap-1 text-sm text-muted-foreground group-hover:text-foreground">
              {c.count} {c.count === 1 ? "tool" : "tools"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </p>
          </Link>
        ))}
      </Container>
    </>
  );
}
