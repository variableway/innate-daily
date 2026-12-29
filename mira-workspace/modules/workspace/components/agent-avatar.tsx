import { Bot, FlaskConical, SearchCheck, ShoppingBag, Sparkles, UsersRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { AgentTone } from "../lib/types";

export function MiraLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={cn("size-9", className)} aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="currentColor" />
      <circle cx="14" cy="14" r="5" fill="var(--primary-foreground)" fillOpacity="0.96" />
      <circle cx="26" cy="14" r="5" fill="var(--primary-foreground)" fillOpacity="0.78" />
      <circle cx="14" cy="26" r="5" fill="var(--primary-foreground)" fillOpacity="0.78" />
      <circle cx="26" cy="26" r="5" fill="var(--primary-foreground)" fillOpacity="0.96" />
      <circle cx="20" cy="20" r="3.2" fill="currentColor" />
    </svg>
  );
}

const toneStyles: Record<AgentTone, string> = {
  mira: "bg-primary text-primary-foreground",
  violet: "bg-agent-violet-soft text-agent-violet",
  yellow: "bg-agent-yellow-soft text-agent-yellow",
  orange: "bg-agent-orange-soft text-agent-orange",
  cyan: "bg-agent-cyan-soft text-agent-cyan",
  pink: "bg-agent-pink-soft text-agent-pink",
};

const toneIcons = { violet: SearchCheck, yellow: FlaskConical, orange: ShoppingBag, cyan: Sparkles, pink: UsersRound };

export function AgentAvatar({ tone = "mira", className, label }: { tone?: AgentTone; className?: string; label?: string }) {
  if (tone === "mira") return <MiraLogo className={cn("shrink-0 text-primary", className)} />;
  const Icon = toneIcons[tone] ?? Bot;
  return (
    <Avatar className={cn("rounded-card", className)}>
      <AvatarFallback className={cn("rounded-card", toneStyles[tone])}>
        {label ? <span>{label}</span> : <Icon className="size-[52%]" strokeWidth={1.8} />}
      </AvatarFallback>
    </Avatar>
  );
}

export function toneBackground(tone: AgentTone) {
  return toneStyles[tone];
}
