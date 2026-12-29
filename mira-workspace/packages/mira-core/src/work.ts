import type { WorkStatus } from "./contracts";

const transitions: Record<WorkStatus, WorkStatus[]> = {
  draft: ["planning", "cancelled"],
  planning: ["running", "blocked", "cancelled"],
  running: ["waiting_user", "blocked", "completed", "failed", "cancelled"],
  waiting_user: ["running", "cancelled"],
  blocked: ["planning", "running", "cancelled"],
  completed: [],
  cancelled: ["planning"],
  failed: ["planning", "running", "cancelled"],
};

export function canTransitionWork(from: WorkStatus, to: WorkStatus) {
  return from === to || transitions[from].includes(to);
}

export function workSessionKey(workId: string, agentId: string) {
  return `${workId}:${agentId}`;
}
