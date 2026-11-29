import { useState } from "react";
import { cn } from "@/lib/utils";

export function ToolLogo({ src, name, className }: { src: string | null; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn("grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-secondary", className)}>
      {src && !failed ? (
        <img src={src} alt={`${name} logo`} loading="lazy" width={64} height={64} className="size-3/5 object-contain" onError={() => setFailed(true)} />
      ) : (
        <span className="text-sm font-semibold text-gradient">{name.slice(0, 2)}</span>
      )}
    </div>
  );
}
