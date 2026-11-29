import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BadgeCheck, Flame, Gift, Sparkles, Clock } from "lucide-react";
import { categoriesQuery, homeQuery } from "@/lib/tools";
import { SearchBar } from "@/components/site/SearchBar";
import { Container, SectionHeader, SampleDataNotice } from "@/components/site/Section";
import { ToolGrid } from "@/components/site/ToolCard";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import { PRICING_META } from "@/lib/pricing";

const POPULAR = ["Chatbot", "Image", "Video", "Transcription", "Coding", "Open source"];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ToolVault — Find the perfect AI tool" },
      { name: "description", content: "Discover, search and compare AI tools for writing, images, video, audio, coding, research and more. Find genuinely free AI tools." },
      { property: "og:title", content: "ToolVault — Find the perfect AI tool" },
      { property: "og:description", content: "Discover the tools shaping the future. Search, filter and compare AI tools across every field." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(homeQuery()), context.queryClient.ensureQueryData(categoriesQuery())]),
  component: Home,
});

function ViewAll({ to, label = "View all" }: { to: "/explore" | "/free" | "/categories"; label?: string }) {
  return (
    <Link to={to} className="inline-flex shrink-0 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
      {label} <ArrowRight className="size-4" />
    </Link>
  );
}

function Home() {
  const { data } = useSuspenseQuery(homeQuery());
  const { data: cats } = useSuspenseQuery(categoriesQuery());
  const total = cats.reduce((n, c) => n + c.count, 0);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="pointer-events-none absolute inset-0 bg-hero" />
        <Container className="relative py-20 text-center sm:py-28">
          <p className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <Sparkles className="size-3.5 text-primary" /> Discover the tools shaping the future
          </p>
          <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-[1.05] sm:text-7xl">
            Find the perfect <span className="text-gradient">AI tool.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Search a growing directory of AI tools across {cats.length} categories — from chatbots and image generators to research, automation and data analysis. Filter by what's genuinely free.
          </p>
          <SearchBar className="mx-auto mt-10 max-w-2xl text-left" />
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-muted-foreground">Popular:</span>
            {POPULAR.map((p) => (
              <Link key={p} to="/explore" search={{ q: p }} className="rounded-full border border-border px-3 py-1 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
                {p}
              </Link>
            ))}
          </div>
          <dl className="mx-auto mt-14 grid max-w-xl grid-cols-3 gap-4 text-center">
            <div><dt className="text-xs text-muted-foreground">Tools listed</dt><dd className="mt-1 text-2xl font-semibold">{total}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Categories</dt><dd className="mt-1 text-2xl font-semibold">{cats.length}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Pricing types</dt><dd className="mt-1 text-2xl font-semibold">5</dd></div>
          </dl>
        </Container>
      </section>

      <Container className="space-y-24 pt-20">
        <section>
          <SectionHeader eyebrow="Featured" title="Featured AI tools" description="Widely used tools worth knowing." action={<ViewAll to="/explore" />} />
          <ToolGrid tools={data.featured} cats={cats} />
        </section>

        <section>
          <SectionHeader eyebrow="Trending" title={"Trending now"} action={<ViewAll to="/explore" />} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.trending.map((t, i) => (
              <Link key={t.id} to="/tools/$slug" params={{ slug: t.slug }} className="group flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-electric/40">
                <span className="font-mono text-sm text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{t.tagline}</p>
                </div>
                <Flame className="size-4 shrink-0 text-electric opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="Categories" title="Browse by category" action={<ViewAll to="/categories" label="All categories" />} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {cats.map((c) => (
              <Link key={c.slug} to="/categories/$slug" params={{ slug: c.slug }} className="group rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40">
                <CategoryIcon name={c.icon} className="size-5 text-primary transition-colors group-hover:text-electric" />
                <p className="mt-3 font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.count} {c.count === 1 ? "tool" : "tools"}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-10">
          <div className="pointer-events-none absolute inset-0 bg-hero opacity-70" />
          <div className="relative">
            <SectionHeader
              eyebrow="Free AI"
              title="Genuinely free AI tools"
              description="Completely free and open-source tools. Free trials are never labelled as free."
              action={<ViewAll to="/free" label="All free tools" />}
            />
            <div className="mb-6 flex flex-wrap gap-2">
              {(["completely_free", "free_tier", "open_source"] as const).map((p) => (
                <Link key={p} to="/free" search={{ pricing: p }} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${PRICING_META[p].tone}`}>
                  {p === "completely_free" ? <Gift className="size-3.5" /> : <BadgeCheck className="size-3.5" />} {PRICING_META[p].label}
                </Link>
              ))}
            </div>
            <ToolGrid tools={data.free} cats={cats} />
          </div>
        </section>

        <section>
          <SectionHeader eyebrow="New" title="Recently added" action={<ViewAll to="/explore" />} />
          <div className="grid gap-3 md:grid-cols-2">
            {data.recent.map((t) => (
              <Link key={t.id} to="/tools/$slug" params={{ slug: t.slug }} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40">
                <Clock className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{t.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{t.tagline}</p>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-xs ${PRICING_META[t.pricing_type].tone}`}>{PRICING_META[t.pricing_type].short}</span>
              </Link>
            ))}
          </div>
        </section>

        <SampleDataNotice />
      </Container>
    </>
  );
}
