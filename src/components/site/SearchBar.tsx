import { useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { toolNamesQuery } from "@/lib/tools";
import { cn } from "@/lib/utils";

export function SearchBar({ size = "lg", defaultValue = "", className }: { size?: "lg" | "md"; defaultValue?: string; className?: string }) {
  const navigate = useNavigate();
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { data: names } = useQuery({ ...toolNamesQuery(), enabled: open });

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q || !names) return [];
    return names.filter((n) => n.name.toLowerCase().includes(q)).slice(0, 6);
  }, [value, names]);

  const submit = (q: string) => {
    setOpen(false);
    navigate({ to: "/explore", search: q.trim() ? { q: q.trim() } : {} });
  };

  return (
    <form
      role="search"
      onSubmit={(e) => { e.preventDefault(); submit(value); }}
      className={cn("relative", className)}
    >
      <div className={cn(
        "flex items-center gap-3 rounded-2xl border border-border bg-card/80 backdrop-blur transition-colors focus-within:border-primary/60",
        size === "lg" ? "p-2 pl-5" : "p-1.5 pl-4",
      )}>
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search AI tools"
          value={value}
          onChange={(e) => { setValue(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => { blurTimer.current = setTimeout(() => setOpen(false), 150); }}
          placeholder="Search tools, e.g. image generator, transcription…"
          className={cn("min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-muted-foreground", size === "lg" ? "py-2 text-base sm:text-lg" : "py-1.5 text-sm")}
        />
        <button type="submit" className={cn("shrink-0 rounded-xl bg-brand font-medium text-primary-foreground transition-opacity hover:opacity-90", size === "lg" ? "px-5 py-3" : "px-4 py-2 text-sm")}>
          Search
        </button>
      </div>
      {open && suggestions.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-glow">
          {suggestions.map((s) => (
            <li key={s.slug}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { setOpen(false); navigate({ to: "/tools/$slug", params: { slug: s.slug } }); }}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-accent"
              >
                {s.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}
