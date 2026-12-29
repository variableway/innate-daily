import type { AgentProfile } from "@mira/core";

export function directWorkId(agentId: string, sessionKey = 0) {
  return `direct-${agentId}-${sessionKey}`;
}

export function conversationPreview(agent: AgentProfile, latestMessage?: string) {
  return latestMessage || agent.description;
}
