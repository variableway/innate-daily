"use client";

import type { AgentProfile } from "@mira/core";
import { agentKindLabel } from "@/modules/workspace/lib/agent-view";

export function AgentTargetSelect({
  agents,
  value,
  onChange,
  label = "发送目标",
  id,
  className,
}: {
  agents: AgentProfile[];
  value: string;
  onChange: (agentId: string) => void;
  label?: string;
  id?: string;
  className?: string;
}) {
  return (
    <label className={className ?? "inline-flex"} htmlFor={id}>
      <span className="sr-only">{label}</span>
      <select
        id={id}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-full max-w-full rounded-control border bg-card px-2 text-[11px] text-secondary-foreground outline-none focus:ring-3 focus:ring-ring"
      >
        {agents.map((agent) => (
          <option key={agent.id} value={agent.id}>{agent.name} · {agentKindLabel(agent)}</option>
        ))}
      </select>
    </label>
  );
}
