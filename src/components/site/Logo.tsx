import { Link } from "@tanstack/react-router";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tv-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--electric)" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="url(#tv-g)" />
      <circle cx="16" cy="16" r="7.5" fill="none" stroke="white" strokeWidth="2.2" />
      <circle cx="16" cy="16" r="2.4" fill="white" />
      <path d="M16 8.5v3M16 20.5v3M8.5 16h3M20.5 16h3" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
      <LogoMark />
      <span className="text-lg">ToolVault</span>
    </Link>
  );
}
