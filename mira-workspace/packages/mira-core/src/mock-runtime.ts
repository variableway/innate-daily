import { agentProfiles, getAgentProfile } from "./agents";
import { formatAnnotationForAgent } from "./annotations";
import type {
  AgentProfile,
  ChatMessage,
  ForwardAnnotationInput,
  ForwardAnnotationResult,
  MiraRuntime,
  SendMessageInput,
  SendMessageResult,
  WorkItem,
  WorkSession,
} from "./contracts";
import { workSessionKey } from "./work";

/** Shared deterministic adapter used by both standalone and DSH mock previews. */
export class MockMiraRuntime implements MiraRuntime {
  private readonly sessions = new Map<string, WorkSession>();
  private readonly works = new Map<string, WorkItem>();
  private readonly messages = new Map<string, ChatMessage[]>();
  private sequence = 0;

  constructor(private readonly profiles: AgentProfile[] = agentProfiles) {}

  registerWork(work: WorkItem) {
    this.works.set(work.id, work);
  }

  async listAgents() {
    return [...this.profiles];
  }

  async openWork(workId: string, agentId?: string): Promise<WorkSession> {
    const work = this.works.get(workId);
    const targetAgentId = agentId ?? work?.ownerAgentId ?? "mira";
    const target = getAgentProfile(targetAgentId, this.profiles);
    if (!target) throw new Error(`Unknown agent profile: ${targetAgentId}`);
    const key = workSessionKey(workId, targetAgentId);
    const existing = this.sessions.get(key);
    if (existing) return existing;
    const session: WorkSession = {
      id: `work-session-${++this.sequence}`,
      workId,
      agentId: targetAgentId,
      runtimeSessionId: `mock-${key}`,
      presetId: target.presetId,
      status: "active",
    };
    this.sessions.set(key, session);
    this.messages.set(session.runtimeSessionId, []);
    return session;
  }

  async sendMessage(input: SendMessageInput): Promise<SendMessageResult> {
    const session = Array.from(this.sessions.values()).find((item) => item.runtimeSessionId === input.sessionId);
    if (!session) throw new Error(`Unknown work session: ${input.sessionId}`);
    const target = getAgentProfile(session.agentId, this.profiles);
    if (!target) throw new Error(`Unknown agent profile: ${session.agentId}`);
    if (!target.modelPolicy.allowedModels.includes(input.model)) throw new Error(`Model ${input.model} is not allowed for ${target.name}`);
    const createdAt = new Date().toISOString();
    const userMessage: ChatMessage = {
      id: `message-${++this.sequence}`,
      sessionId: input.sessionId,
      role: "user",
      text: input.text,
      model: input.model,
      agentId: target.id,
      annotation: input.annotation,
      workId: session.workId,
      createdAt,
    };
    const assistantMessage: ChatMessage = {
      id: `message-${++this.sequence}`,
      sessionId: input.sessionId,
      role: "assistant",
      text: `Mock 演示 · ${input.model}（未调用真实模型）｜${target.name} 收到你的第 ${this.getMessages(input.sessionId).length / 2 + 1} 轮消息。${input.annotation ? "页面、元素选择器和评论上下文也已保留。" : "我会基于当前工作目标继续处理。"}`,
      model: input.model,
      agentId: target.id,
      workId: session.workId,
      createdAt: new Date().toISOString(),
    };
    this.messages.set(input.sessionId, [...this.getMessages(input.sessionId), userMessage, assistantMessage]);
    return { userMessage, assistantMessage };
  }

  async forwardAnnotation(input: ForwardAnnotationInput): Promise<ForwardAnnotationResult> {
    const target = getAgentProfile(input.targetAgentId, this.profiles);
    if (!target) throw new Error(`Unknown agent profile: ${input.targetAgentId}`);
    const workId = input.workId ?? input.annotation.workId ?? `annotation-${input.annotation.id}`;
    const work = this.works.get(workId);
    const session = await this.openWork(workId, target.id);
    return { session, target, prompt: formatAnnotationForAgent(input.annotation, target, work) };
  }

  getMessages(sessionId: string) {
    return this.messages.get(sessionId) ?? [];
  }

  getSession(workId: string, agentId: string) {
    return this.sessions.get(workSessionKey(workId, agentId));
  }
}
