import type { AgentProfile } from "@mira/core";
import type { AgentTone } from "./types";

const tones: Record<string, AgentTone> = {
  mira: "mira",
  research: "violet",
  product: "yellow",
  commerce: "orange",
  "commerce-team": "pink",
};

export function agentTone(agentId: string): AgentTone {
  return tones[agentId] ?? "cyan";
}

export function agentKindLabel(agent: AgentProfile) {
  if (agent.kind === "team") return "团队";
  if (agent.kind === "coordinator") return "协调者";
  return "助手";
}
