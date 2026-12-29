"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Clock3, ListChecks } from "lucide-react";
import { workSessionKey } from "@mira/core";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AgentTargetSelect } from "@/modules/members/components/agent-target-select";
import { MessageComposer } from "@/modules/messages/components/message-composer";
import { MessageThread } from "@/modules/messages/components/message-thread";
import { workStatusLabels, workStatusVariant } from "@/modules/tasks/lib/work-view";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { agentKindLabel, agentTone } from "@/modules/workspace/lib/agent-view";
import { errorMessage, type Notify } from "@/modules/workspace/lib/notifications";
import type { FocusedWorkLocation } from "@/modules/workspace/lib/types";
import { useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";

export function FocusedWorkPage({ location, onBack, onChangeAgent, onNotify }: { location: FocusedWorkLocation; onBack: () => void; onChangeAgent: (workId: string, agentId: string) => Promise<void>; onNotify: Notify }) {
  const { agents, works, sessions, openWork, sendMessage, getMessages } = useStandaloneRuntime();
  const [draft, setDraft] = useState("");
  const work = works.find((item) => item.id === location.workId);
  const agent = agents.find((item) => item.id === location.agentId);
  const session = sessions[workSessionKey(location.workId, location.agentId)];

  useEffect(() => {
    if (!agent || session) return;
    void openWork(location.workId, agent.id).catch((error: unknown) => onNotify(errorMessage(error, "WorkSession 打开失败"), "error"));
  }, [agent, location.workId, openWork, onNotify, session]);
  useEffect(() => setDraft(""), [location.workId, location.agentId]);

  const messages = session ? getMessages(session.runtimeSessionId) : [];
  if (!work || !agent) return <section className="flex flex-1 items-center justify-center rounded-panel border bg-card text-sm text-muted-foreground">正在恢复 Work 与执行目标…</section>;
  const send = async (text: string, model: string) => {
    const activeSession = session ?? await openWork(work.id, agent.id);
    await sendMessage(activeSession.runtimeSessionId, text, model);
  };

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-panel border bg-card shadow-panel" data-testid="focused-work">
      <header className="flex min-h-[76px] shrink-0 flex-wrap items-center gap-3 border-b px-3 py-3 sm:px-5">
        <Button variant="ghost" size="icon-sm" aria-label="返回工作清单" onClick={onBack}><ArrowLeft /></Button>
        <AgentAvatar tone={agentTone(agent.id)} className="hidden size-10 sm:block" />
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><Badge variant="secondary">Focused Work</Badge><Badge variant={workStatusVariant(work.status)}>{workStatusLabels[work.status]}</Badge></div><h2 className="mt-1.5 truncate text-[15px] font-semibold">{work.goal}</h2></div>
        <AgentTargetSelect agents={agents} value={agent.id} onChange={(agentId) => void onChangeAgent(work.id, agentId)} label="Work 执行目标" className="flex w-full sm:w-auto" />
      </header>
      <ScrollArea className="min-h-0 flex-1" data-testid="work-scroll">
        <div className="mx-auto w-full max-w-3xl px-3 pb-8 pt-5 page-enter sm:px-6 sm:pt-6">
          <div className="grid gap-3 rounded-panel border bg-sidebar p-4 sm:grid-cols-3">
            <div><p className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><ListChecks className="size-3.5" />当前目标</p><p className="mt-2 text-[11px] leading-5 text-secondary-foreground">{work.project} · 进度 {work.progress}%</p></div>
            <div><p className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><CheckCircle2 className="size-3.5" />执行者</p><p className="mt-2 text-[11px] text-secondary-foreground">{agent.name} · {agentKindLabel(agent)}</p></div>
            <div><p className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><Clock3 className="size-3.5" />WorkSession</p><p className="mt-2 break-all font-mono text-[9px] text-secondary-foreground" data-testid="work-session-id">{session?.runtimeSessionId ?? "正在创建"}</p></div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground"><Badge variant={session?.status === "active" ? "success" : "secondary"}>{session?.status ?? "opening"}</Badge><span>{work.id}</span><span>·</span><span>{agent.presetId}</span></div>
          <MessageThread key={session?.runtimeSessionId ?? `${work.id}:${agent.id}`} messages={messages} agents={agents} />
          {messages.length === 0 && <div className="mt-8 rounded-panel border border-dashed p-6 text-center"><p className="text-[12px] font-medium">继续推进这项工作</p><p className="mt-2 text-[11px] leading-5 text-muted-foreground">发送消息后，{agent.name} 会在当前 WorkSession 中立即回复；返回清单再进入会恢复同一上下文。</p></div>}
        </div>
      </ScrollArea>
      <footer className="shrink-0 border-t bg-card px-3 py-3 sm:px-5 sm:py-4"><MessageComposer target={agent} sessionId={session?.runtimeSessionId ?? `${work.id}:${agent.id}`} draft={draft} onDraftChange={setDraft} onSend={send} onNotify={onNotify} placeholder={`继续这项工作，发给 ${agent.name}：`} /></footer>
    </section>
  );
}
