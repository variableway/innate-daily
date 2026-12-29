"use client";

import { AgentDirectory } from "@/modules/members/components/agent-directory";
import { useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";

export function AgentsPanel({ onContact }: { onContact: (agentId: string) => void }) {
  const { agents } = useStandaloneRuntime();
  return <AgentDirectory agents={agents} onContact={onContact} compact />;
}
