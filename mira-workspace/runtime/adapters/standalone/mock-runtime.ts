import { agentProfiles, MockMiraRuntime, type WorkItem } from "@mira/core";
import { initialWorks } from "@/lib/data";

/** A single runtime instance owns all standalone WorkSessions and message history. */
export function createStandaloneRuntime() {
  const runtime = new MockMiraRuntime(agentProfiles);
  initialWorks.forEach((work) => runtime.registerWork(work));
  agentProfiles.forEach((agent) => {
    const work: WorkItem = {
      id: `direct-${agent.id}-0`,
      goal: `与${agent.name}直接协作`,
      project: "消息",
      status: "running",
      ownerAgentId: agent.id,
      progress: 0,
      contextIds: [],
      createdAt: "2026-11-19T09:00:00.000Z",
      updatedAt: "2026-11-19T09:00:00.000Z",
    };
    runtime.registerWork(work);
  });
  return runtime;
}
