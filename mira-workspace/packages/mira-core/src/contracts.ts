export type WorkStatus = "draft" | "planning" | "running" | "waiting_user" | "blocked" | "completed" | "cancelled" | "failed";
export type AgentKind = "person" | "team" | "coordinator";
export type MessageRole = "user" | "assistant" | "system";

export interface WorkItem {
  id: string;
  goal: string;
  project: string;
  status: WorkStatus;
  ownerAgentId: string;
  progress: number;
  contextIds: string[];
  activeSessionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkSession {
  id: string;
  workId: string;
  agentId: string;
  runtimeSessionId: string;
  presetId: string;
  status: "active" | "waiting" | "completed" | "failed";
}

export interface ModelPolicy {
  defaultModel: string;
  allowedModels: string[];
  lockForMembers?: boolean;
}

export interface AgentPreload {
  kind: "instruction" | "file" | "workspace";
  ref: string;
}

export interface AgentProfile {
  id: string;
  kind: AgentKind;
  name: string;
  description: string;
  presetId: string;
  skills: string[];
  members?: Array<{ agentId: string; role: string }>;
  preload: AgentPreload[];
  modelPolicy: ModelPolicy;
}

export interface BrowserAnnotation {
  id: string;
  url: string;
  pageTitle: string;
  selector: string;
  tagName: string;
  snippet: string;
  comment: string;
  createdAt: string;
  resolved: boolean;
  workId?: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: MessageRole;
  text: string;
  model?: string;
  agentId?: string;
  annotation?: BrowserAnnotation;
  workId?: string;
  createdAt: string;
}

export interface SendMessageInput {
  sessionId: string;
  text: string;
  model: string;
  annotation?: BrowserAnnotation;
}

export interface SendMessageResult {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export interface ForwardAnnotationInput {
  annotation: BrowserAnnotation;
  targetAgentId: string;
  workId?: string;
  model?: string;
}

export interface ForwardAnnotationResult {
  session: WorkSession;
  target: AgentProfile;
  prompt: string;
}

export interface DomainEvent<T = unknown> {
  eventVersion: 1;
  type: string;
  aggregateId: string;
  workId?: string;
  actorId: string;
  occurredAt: string;
  payload: T;
}

export interface MiraRuntime {
  listAgents(): Promise<AgentProfile[]>;
  openWork(workId: string, agentId?: string): Promise<WorkSession>;
  sendMessage(input: SendMessageInput): Promise<SendMessageResult>;
  forwardAnnotation(input: ForwardAnnotationInput): Promise<ForwardAnnotationResult>;
}
