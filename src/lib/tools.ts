import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PricingType } from "./pricing";

export type SortOption = "popular" | "newest" | "az";

export type Tool = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  logo_url: string | null;
  website_url: string;
  category_slug: string;
  pricing_type: PricingType;
  pricing_details: string;
  features: string[];
  pros: string[];
  cons: string[];
  platforms: string[];
  use_cases: string[];
  tags: string[];
  popularity: number;
  is_featured: boolean;
  is_trending: boolean;
  is_sample: boolean;
  created_at: string;
};

export type ToolCardData = Pick<
  Tool,
  | "id"
  | "slug"
  | "name"
  | "tagline"
  | "logo_url"
  | "website_url"
  | "category_slug"
  | "pricing_type"
  | "tags"
  | "is_sample"
>;

export type Category = {
  slug: string;
  name: string;
  description: string;
  icon: string;
  sort_order: number;
};

const CARD_COLUMNS =
  "id,slug,name,tagline,logo_url,website_url,category_slug,pricing_type,tags,is_sample";

export const PAGE_SIZE = 24;

export type ToolFilters = {
  q?: string;
  category?: string;
  pricing?: PricingType[];
  sort?: SortOption;
  page?: number;
};

function cleanQuery(q: string) {
  return q.replace(/[%,()*\\]/g, " ").trim().slice(0, 80);
}

export const toolsListQuery = (f: ToolFilters) =>
  queryOptions({
    queryKey: ["tools", "list", f],
    queryFn: async () => {
      const page = Math.max(1, f.page ?? 1);
      let query = supabase.from("tools").select(CARD_COLUMNS, { count: "exact" });
      const q = f.q ? cleanQuery(f.q) : "";
      if (q) {
        query = query.or(
          `name.ilike.%${q}%,tagline.ilike.%${q}%,description.ilike.%${q}%,tags.cs.{${q.toLowerCase()}}`,
        );
      }
      if (f.category) query = query.eq("category_slug", f.category);
      if (f.pricing && f.pricing.length > 0) query = query.in("pricing_type", f.pricing);
      const sort = f.sort ?? "popular";
      if (sort === "newest") query = query.order("created_at", { ascending: false });
      else if (sort === "az") query = query.order("name", { ascending: true });
      else query = query.order("popularity", { ascending: false });
      const from = (page - 1) * PAGE_SIZE;
      const { data, error, count } = await query.range(from, from + PAGE_SIZE - 1);
      if (error) throw new Error(error.message);
      return { tools: (data ?? []) as ToolCardData[], total: count ?? 0 };
    },
  });

export const homeQuery = () =>
  queryOptions({
    queryKey: ["tools", "home"],
    queryFn: async () => {
      const [featured, trending, free, recent] = await Promise.all([
        supabase.from("tools").select(CARD_COLUMNS).eq("is_featured", true).order("popularity", { ascending: false }).limit(6),
        supabase.from("tools").select(CARD_COLUMNS).eq("is_trending", true).order("popularity", { ascending: false }).limit(8),
        supabase.from("tools").select(CARD_COLUMNS).in("pricing_type", ["completely_free", "open_source"]).order("popularity", { ascending: false }).limit(6),
        supabase.from("tools").select(CARD_COLUMNS).order("created_at", { ascending: false }).limit(6),
      ]);
      for (const r of [featured, trending, free, recent]) if (r.error) throw new Error(r.error.message);
      return {
        featured: (featured.data ?? []) as ToolCardData[],
        trending: (trending.data ?? []) as ToolCardData[],
        free: (free.data ?? []) as ToolCardData[],
        recent: (recent.data ?? []) as ToolCardData[],
      };
    },
  });

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ["categories"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const [cats, tools] = await Promise.all([
        supabase.from("categories").select("*").order("sort_order"),
        supabase.from("tools").select("category_slug"),
      ]);
      if (cats.error) throw new Error(cats.error.message);
      const counts: Record<string, number> = {};
      for (const t of tools.data ?? []) counts[t.category_slug] = (counts[t.category_slug] ?? 0) + 1;
      return (cats.data ?? []).map((c) => ({ ...(c as Category), count: counts[c.slug] ?? 0 }));
    },
  });

export const toolQuery = (slug: string) =>
  queryOptions({
    queryKey: ["tools", "detail", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("tools").select("*").eq("slug", slug).maybeSingle();
      if (error) throw new Error(error.message);
      if (!data) return null;
      const tool = data as unknown as Tool;
      const { data: similar } = await supabase
        .from("tools")
        .select(CARD_COLUMNS)
        .eq("category_slug", tool.category_slug)
        .neq("slug", slug)
        .order("popularity", { ascending: false })
        .limit(3);
      return { tool, similar: (similar ?? []) as ToolCardData[] };
    },
  });

export const toolsBySlugsQuery = (slugs: string[]) =>
  queryOptions({
    queryKey: ["tools", "compare", slugs],
    queryFn: async () => {
      if (slugs.length === 0) return [] as Tool[];
      const { data, error } = await supabase.from("tools").select("*").in("slug", slugs);
      if (error) throw new Error(error.message);
      const list = (data ?? []) as unknown as Tool[];
      return slugs.map((s) => list.find((t) => t.slug === s)).filter((t): t is Tool => !!t);
    },
  });

export const toolNamesQuery = () =>
  queryOptions({
    queryKey: ["tools", "names"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("tools").select("slug,name").order("name");
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
