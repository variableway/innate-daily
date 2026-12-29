export type WorkspaceView =
  | "messages"
  | "browser"
  | "automations"
  | "tasks"
  | "work"
  | "files"
  | "members"
  | "activity";

export type ToolView =
  | "agents"
  | "flows"
  | "explore"
  | "apps"
  | "benefits"
  | "notifications"
  | "settings"
  | "help"
  | "artifact";

export type AgentTone = "mira" | "violet" | "yellow" | "orange" | "cyan" | "pink";

export interface FocusedWorkLocation {
  workId: string;
  agentId: string;
}
