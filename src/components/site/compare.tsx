import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { GitCompareArrows, X } from "lucide-react";

const KEY = "toolvault.compare";
export const MAX_COMPARE = 4;

type Ctx = { slugs: string[]; toggle: (slug: string) => void; remove: (slug: string) => void; clear: () => void; has: (slug: string) => boolean };
const CompareContext = createContext<Ctx | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(v)) setSlugs(v.filter((s) => typeof s === "string").slice(0, MAX_COMPARE));
    } catch { /* ignore */ }
  }, []);
  const save = useCallback((next: string[]) => {
    setSlugs(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  }, []);
  const value = useMemo<Ctx>(() => ({
    slugs,
    has: (s) => slugs.includes(s),
    toggle: (s) => save(slugs.includes(s) ? slugs.filter((x) => x !== s) : [...slugs, s].slice(-MAX_COMPARE)),
    remove: (s) => save(slugs.filter((x) => x !== s)),
    clear: () => save([]),
  }), [slugs, save]);
  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside CompareProvider");
  return ctx;
}

export function CompareTray() {
  const { slugs, remove, clear } = useCompare();
  if (slugs.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="flex max-w-full items-center gap-3 rounded-2xl border border-border bg-popover/90 p-2 pl-4 shadow-glow backdrop-blur-xl">
        <span className="hidden text-sm text-muted-foreground sm:inline">Compare</span>
        <div className="flex min-w-0 gap-1.5 overflow-x-auto">
          {slugs.map((s) => (
            <span key={s} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-secondary px-2 py-1 text-xs">
              {s}
              <button onClick={() => remove(s)} aria-label={`Remove ${s} from comparison`} className="text-muted-foreground hover:text-foreground">
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
        <button onClick={clear} className="shrink-0 text-xs text-muted-foreground hover:text-foreground">Clear</button>
        <Link
          to="/compare"
          search={{ tools: slugs.join(",") }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-sm font-medium text-primary-foreground"
        >
          <GitCompareArrows className="size-4" /> Compare {slugs.length}
        </Link>
      </div>
    </div>
  );
}
