import type { AgentProfile, DomainEvent, WorkItem } from "@mira/core";

export interface ActivityProjection {
  key: string;
  title: string;
  detail: string;
  agentId: string;
  workId: string;
  occurredAt: string;
  unread: boolean;
}

function text(payload: Record<string, unknown>, key: string, fallback = "") {
  return typeof payload[key] === "string" ? payload[key] : fallback;
}

export function projectActivity(events: DomainEvent[], works: WorkItem[], agents: AgentProfile[], readKeys: Set<string>): ActivityProjection[] {
  const workIds = new Set(works.map((work) => work.id));
  return events.flatMap((event, index) => {
    if (!event.workId || !workIds.has(event.workId)) return [];
    const payload = typeof event.payload === "object" && event.payload !== null ? event.payload as Record<string, unknown> : {};
    const work = works.find((item) => item.id === event.workId);
    const agentId = text(payload, "agentId", text(payload, "targetAgentId", text(payload, "ownerAgentId", event.actorId)));
    const agentName = agents.find((agent) => agent.id === agentId)?.name ?? agentId;
    const key = `${event.type}:${event.aggregateId}:${event.occurredAt}:${index}`;
    let title = "Work 已更新";
    let detail = work?.goal ?? event.workId;
    if (event.type === "work.created") {
      title = "创建了新工作";
      detail = text(payload, "goal", detail);
    } else if (event.type === "work.session_opened") {
      title = `${agentName} 进入 Focused Work`;
      detail = `${work?.goal ?? event.workId} · ${text(payload, "runtimeSessionId")}`;
    } else if (event.type === "message.received") {
      title = `${agentName} 完成了一轮回复`;
      detail = text(payload, "text", detail);
    } else if (event.type === "annotation.forwarded") {
      title = `${agentName} 收到网页标注`;
      detail = `${text(payload, "pageTitle")} · ${text(payload, "comment")}`;
    }
    return [{ key, title, detail, agentId, workId: event.workId, occurredAt: event.occurredAt, unread: !readKeys.has(key) }];
  }).reverse();
}
