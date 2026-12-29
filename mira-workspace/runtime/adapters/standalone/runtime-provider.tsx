"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  canTransitionWork,
  workSessionKey,
  type AgentProfile,
  type ChatMessage,
  type DomainEvent,
  type ForwardAnnotationInput,
  type ForwardAnnotationResult,
  type SendMessageResult,
  type WorkItem,
  type WorkSession,
} from "@mira/core";
import { initialWorks } from "@/lib/data";
import { createStandaloneRuntime } from "./mock-runtime";

export interface SentAnnotationResult extends ForwardAnnotationResult {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

interface CreateWorkInput {
  goal: string;
  project?: string;
  ownerAgentId?: string;
}

interface StandaloneRuntimeValue {
  agents: AgentProfile[];
  works: WorkItem[];
  sessions: Record<string, WorkSession>;
  events: DomainEvent[];
  createWork: (input: CreateWorkInput) => WorkItem;
  openWork: (workId: string, agentId?: string) => Promise<WorkSession>;
  sendMessage: (sessionId: string, text: string, model: string, annotation?: ChatMessage["annotation"]) => Promise<SendMessageResult>;
  forwardAnnotation: (input: ForwardAnnotationInput) => Promise<SentAnnotationResult>;
  getMessages: (sessionId: string) => ChatMessage[];
  getSession: (workId: string, agentId: string) => WorkSession | undefined;
  clearMessages: (sessionId: string) => void;
}

const StandaloneRuntimeContext = createContext<StandaloneRuntimeValue | null>(null);

export function StandaloneRuntimeProvider({ children }: { children: ReactNode }) {
  const [runtime] = useState(createStandaloneRuntime);
  const [agents, setAgents] = useState<AgentProfile[]>([]);
  const [works, setWorks] = useState<WorkItem[]>(() => initialWorks.map((work) => ({ ...work })));
  const [sessions, setSessions] = useState<Record<string, WorkSession>>({});
  const [events, setEvents] = useState<DomainEvent[]>([]);
  const [, setRevision] = useState(0);

  useEffect(() => {
    let mounted = true;
    void runtime.listAgents().then((profiles) => { if (mounted) setAgents(profiles); });
    return () => { mounted = false; };
  }, [runtime]);

  const publish = useCallback((type: string, aggregateId: string, actorId: string, workId: string | undefined, payload: Record<string, unknown>) => {
    const event: DomainEvent = { eventVersion: 1, type, aggregateId, workId, actorId, occurredAt: new Date().toISOString(), payload };
    setEvents((current) => [...current, event]);
  }, []);

  const projectSession = useCallback((session: WorkSession) => {
    setSessions((current) => ({ ...current, [workSessionKey(session.workId, session.agentId)]: session }));
    setWorks((current) => current.map((work) => {
      if (work.id !== session.workId) return work;
      const status = canTransitionWork(work.status, "running") && work.status !== "completed" ? "running" : work.status;
      const updated = { ...work, status, activeSessionId: session.id, updatedAt: new Date().toISOString() };
      runtime.registerWork(updated);
      return updated;
    }));
  }, [runtime]);

  const createWork = useCallback(({ goal, project = "我的新工作", ownerAgentId = "mira" }: CreateWorkInput) => {
    const timestamp = new Date().toISOString();
    const work: WorkItem = {
      id: `work-${Date.now()}`,
      goal: goal.trim(),
      project,
      status: "planning",
      ownerAgentId,
      progress: 0,
      contextIds: [],
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    runtime.registerWork(work);
    setWorks((current) => [work, ...current]);
    publish("work.created", work.id, "user", work.id, { goal: work.goal, project: work.project, ownerAgentId });
    return work;
  }, [publish, runtime]);

  const openWork = useCallback(async (workId: string, agentId?: string) => {
    const resumed = agentId ? Boolean(runtime.getSession(workId, agentId)) : false;
    const session = await runtime.openWork(workId, agentId);
    projectSession(session);
    publish("work.session_opened", session.id, "user", session.workId, {
      agentId: session.agentId,
      sessionId: session.id,
      runtimeSessionId: session.runtimeSessionId,
      presetId: session.presetId,
      resumed,
    });
    return session;
  }, [projectSession, publish, runtime]);

  const sendMessage = useCallback(async (sessionId: string, text: string, model: string, annotation?: ChatMessage["annotation"]) => {
    const result = await runtime.sendMessage({ sessionId, text, model, annotation });
    setRevision((value) => value + 1);
    const agentId = result.assistantMessage.agentId ?? "mira";
    publish("message.received", sessionId, agentId, result.assistantMessage.workId, {
      agentId,
      model,
      text: result.userMessage.text,
      userMessageId: result.userMessage.id,
      assistantMessageId: result.assistantMessage.id,
    });
    return result;
  }, [publish, runtime]);

  const forwardAnnotation = useCallback(async (input: ForwardAnnotationInput): Promise<SentAnnotationResult> => {
    const forwarded = await runtime.forwardAnnotation(input);
    projectSession(forwarded.session);
    const model = input.model && forwarded.target.modelPolicy.allowedModels.includes(input.model)
      ? input.model
      : forwarded.target.modelPolicy.defaultModel;
    const messages = await runtime.sendMessage({ sessionId: forwarded.session.runtimeSessionId, text: forwarded.prompt, model, annotation: input.annotation });
    setRevision((value) => value + 1);
    publish("annotation.forwarded", input.annotation.id, forwarded.target.id, forwarded.session.workId, {
      targetAgentId: forwarded.target.id,
      agentId: forwarded.target.id,
      annotationId: input.annotation.id,
      pageTitle: input.annotation.pageTitle,
      selector: input.annotation.selector,
      comment: input.annotation.comment,
      runtimeSessionId: forwarded.session.runtimeSessionId,
      model,
    });
    return { ...forwarded, ...messages };
  }, [projectSession, publish, runtime]);

  const getMessages = useCallback((sessionId: string) => runtime.getMessages(sessionId), [runtime]);
  const getSession = useCallback((workId: string, agentId: string) => runtime.getSession(workId, agentId), [runtime]);
  const clearMessages = useCallback((sessionId: string) => {
    runtime.getMessages(sessionId).splice(0);
    setRevision((value) => value + 1);
  }, [runtime]);

  const value = useMemo<StandaloneRuntimeValue>(() => ({
    agents, works, sessions, events, createWork, openWork, sendMessage, forwardAnnotation, getMessages, getSession, clearMessages,
  }), [agents, works, sessions, events, createWork, openWork, sendMessage, forwardAnnotation, getMessages, getSession, clearMessages]);

  return <StandaloneRuntimeContext.Provider value={value}>{children}</StandaloneRuntimeContext.Provider>;
}

export function useStandaloneRuntime() {
  const value = useContext(StandaloneRuntimeContext);
  if (!value) throw new Error("useStandaloneRuntime must be used inside StandaloneRuntimeProvider");
  return value;
}
