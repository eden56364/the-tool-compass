import {
  BarChart3, Box, Briefcase, Clapperboard, Code, GraduationCap, Image, MessageSquare,
  Mic, Music, Palette, PenLine, Search, Sparkles, Workflow, Zap, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  "message-square": MessageSquare, "pen-line": PenLine, image: Image, clapperboard: Clapperboard,
  music: Music, mic: Mic, code: Code, zap: Zap, briefcase: Briefcase, "graduation-cap": GraduationCap,
  search: Search, workflow: Workflow, palette: Palette, "bar-chart-3": BarChart3, box: Box,
};

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
