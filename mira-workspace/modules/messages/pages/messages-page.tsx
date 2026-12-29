"use client";

import { useEffect, useState } from "react";
import { Bot, FileText, MessagesSquare, MoreHorizontal, PanelLeftOpen, Search, UserRoundPlus } from "lucide-react";
import { workSessionKey } from "@mira/core";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AgentTargetSelect } from "@/modules/members/components/agent-target-select";
import { useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { agentKindLabel, agentTone } from "@/modules/workspace/lib/agent-view";
import { errorMessage, type Notify } from "@/modules/workspace/lib/notifications";
import type { ToolView, WorkspaceView } from "@/modules/workspace/lib/types";
import { AssistantWorkBrief } from "../components/assistant-work-brief";
import { MessageComposer } from "../components/message-composer";
import { MessageThread } from "../components/message-thread";
import { MiraHome } from "../components/mira-home";
import { directWorkId } from "../lib/conversations";

export function MessagesPage({ agentId, sessionKey, sidebarCollapsed, onExpandSidebar, onAgentChange, onNavigate, onOpenTool, onNotify }: {
  agentId: string;
  sessionKey: number;
  sidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  onAgentChange: (agentId: string) => void;
  onNavigate: (view: WorkspaceView) => void;
  onOpenTool: (tool: ToolView) => void;
  onNotify: Notify;
}) {
  const { agents, sessions, openWork, sendMessage, getMessages, clearMessages } = useStandaloneRuntime();
  const [draft, setDraft] = useState("");
  const agent = agents.find((item) => item.id === agentId) ?? agents[0];
  const workId = directWorkId(agent?.id ?? agentId, sessionKey);
  const session = agent ? sessions[workSessionKey(workId, agent.id)] : undefined;

  useEffect(() => {
    if (!agent || session) return;
    void openWork(workId, agent.id).catch((error: unknown) => onNotify(errorMessage(error, "会话创建失败"), "error"));
  }, [agent, workId, session, openWork, onNotify]);
  useEffect(() => setDraft(""), [workId]);

  const messages = session ? getMessages(session.runtimeSessionId) : [];
  if (!agent) return <section className="flex flex-1 items-center justify-center rounded-panel border bg-card text-sm text-muted-foreground">正在加载 Agent 目录…</section>;

  const fillDraft = (text: string) => { setDraft(text); requestAnimationFrame(() => document.getElementById("message-composer")?.focus()); };
  const send = async (text: string, model: string) => {
    const activeSession = session ?? await openWork(workId, agent.id);
    await sendMessage(activeSession.runtimeSessionId, text, model);
  };

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-panel border bg-card shadow-panel">
      <header className="flex min-h-[68px] shrink-0 flex-wrap items-center gap-3 border-b px-3 py-3 sm:px-5">
        {sidebarCollapsed && <Button variant="ghost" size="icon-sm" aria-label="展开消息列表" onClick={onExpandSidebar}><PanelLeftOpen className="size-4" /></Button>}
        <AgentAvatar tone={agentTone(agent.id)} className="hidden size-9 sm:block" />
        <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h2 className="truncate text-[15px] font-semibold tracking-tight">{agent.name}</h2><span className="text-[10px] text-muted-foreground">{agentKindLabel(agent)}</span></div><p className="mt-1 hidden truncate text-[11px] text-muted-foreground sm:block">{agent.description}</p></div>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon-sm" aria-label="搜索会话列表" title="搜索会话列表" onClick={() => document.getElementById("conversation-search")?.focus()}><Search /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="邀请成员" onClick={() => onNotify("成员邀请链接已复制")}><UserRoundPlus /></Button>
          <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="更多会话操作"><MoreHorizontal /></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => onOpenTool("agents")}><Bot />查看 Agent / Team 资料</DropdownMenuItem><DropdownMenuItem onSelect={() => onOpenTool("artifact")}><FileText />打开最近交付</DropdownMenuItem><DropdownMenuItem disabled={!session || messages.length === 0} onSelect={() => session && clearMessages(session.runtimeSessionId)}><MessagesSquare />清空新消息</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
        </div>
        <div className="w-full md:hidden"><AgentTargetSelect agents={agents} value={agent.id} onChange={onAgentChange} label="会话目标" className="flex w-full" /></div>
      </header>
      <ScrollArea className="min-h-0 flex-1" data-testid="messages-scroll">
        {agent.id === "mira" && messages.length === 0 ? <MiraHome onSelectPrompt={fillDraft} onNavigate={onNavigate} onOpenTool={onOpenTool} onNotify={onNotify} /> : <div className="mx-auto w-full max-w-3xl px-3 pb-8 pt-6 page-enter sm:px-6 sm:pt-8"><p className="mb-8 break-all text-center text-[10px] text-muted-foreground">今天 · {session ? session.runtimeSessionId : "正在恢复会话"}</p>{agent.id !== "mira" && messages.length === 0 && <AssistantWorkBrief agent={agent} onSelectPrompt={fillDraft} onOpenArtifact={() => onOpenTool("artifact")} />}<MessageThread key={session?.runtimeSessionId ?? workId} messages={messages} agents={agents} /></div>}
      </ScrollArea>
      <footer className="shrink-0 border-t bg-card px-3 py-3 sm:px-5 sm:py-4"><MessageComposer target={agent} sessionId={session?.runtimeSessionId ?? workId} draft={draft} onDraftChange={setDraft} onSend={send} onNotify={onNotify} placeholder={agent.id === "mira" ? "帮我安排一件工作：" : `发消息给 ${agent.name}`} /></footer>
    </section>
  );
}
