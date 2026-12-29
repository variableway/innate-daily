"use client";

import { useMemo, useState } from "react";
import { ChevronDown, MessageSquarePlus, PanelLeftClose, Plus, Search, UsersRound } from "lucide-react";
import type { AgentProfile } from "@mira/core";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { agentKindLabel, agentTone } from "@/modules/workspace/lib/agent-view";

const filters = ["全部", "私信", "频道", "话题"];

export function ConversationSidebar({
  agents,
  previews,
  selectedId,
  onSelect,
  onNewChat,
  onCollapse,
  onNotify,
}: {
  agents: AgentProfile[];
  previews: Record<string, string>;
  selectedId: string;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onCollapse: () => void;
  onNotify: (message: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("全部");
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return agents.filter((agent) => {
      const matchesQuery = !normalized || `${agent.name}${agent.description}`.toLowerCase().includes(normalized);
      const matchesFilter = filter === "全部"
        || (filter === "私信" && agent.kind !== "team")
        || (filter === "频道" && agent.kind === "team")
        || (filter === "话题" && ["research", "commerce"].includes(agent.id));
      return matchesQuery && matchesFilter;
    });
  }, [agents, filter, query]);

  return (
    <aside className="hidden w-[268px] shrink-0 flex-col overflow-hidden rounded-panel border bg-sidebar shadow-dock md:flex">
      <div className="flex h-[68px] items-center justify-between px-5">
        <div><h1 className="text-[17px] font-semibold tracking-tight">消息</h1><button className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground"><span className="size-1.5 rounded-pill bg-success" />本机空间<ChevronDown className="size-3" /></button></div>
        <div className="flex items-center gap-0.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" aria-label="会话操作"><Plus className="size-5" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end"><DropdownMenuLabel>会话操作</DropdownMenuLabel><DropdownMenuItem onSelect={onNewChat}><MessageSquarePlus />新建会话</DropdownMenuItem><DropdownMenuItem onSelect={() => onNotify("成员邀请链接已复制")}><UsersRound />邀请一位成员</DropdownMenuItem></DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon-sm" aria-label="收起消息列表" onClick={onCollapse}><PanelLeftClose className="size-4" /></Button>
        </div>
      </div>
      <div className="px-4">
        <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="conversation-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索消息" className="h-9 bg-secondary pl-9 text-xs shadow-none" /></div>
        <div className="mt-3 flex items-center gap-5 px-1">{filters.map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)} className={cn("relative pb-2 text-xs text-muted-foreground hover:text-foreground", filter === item && "font-medium text-primary")}>{item}{filter === item && <span className="absolute inset-x-1 -bottom-0.5 h-0.5 rounded-pill bg-primary" />}</button>)}</div>
      </div>
      <ScrollArea className="mt-1 flex-1 px-3">
        <div className="space-y-1 pb-4">
          {filtered.map((agent) => (
            <button key={agent.id} aria-current={selectedId === agent.id ? "page" : undefined} onClick={() => onSelect(agent.id)} className={cn("group flex w-full items-start gap-3 rounded-card p-3 text-left transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selectedId === agent.id && "bg-primary-soft hover:bg-primary-soft")}>
              <AgentAvatar tone={agentTone(agent.id)} className="size-9" />
              <span className="min-w-0 flex-1"><span className="flex items-center gap-1.5"><span className="truncate text-[13px] font-medium">{agent.name}</span><span className="truncate text-[9px] text-muted-foreground">{agentKindLabel(agent)}</span><span className="ml-auto shrink-0 text-[10px] text-muted-foreground">09:41</span></span><span className="mt-1.5 block truncate text-[11px] leading-4 text-muted-foreground">{previews[agent.id] ?? agent.description}</span></span>
            </button>
          ))}
          {filtered.length === 0 && <div className="flex flex-col items-center px-4 py-16 text-center"><Search className="mb-3 size-5 text-muted-foreground" /><p className="text-sm font-medium">没有找到相关消息</p><p className="mt-1 text-xs text-muted-foreground">试试其他关键词或分类</p></div>}
        </div>
      </ScrollArea>
      <div className="m-3 flex items-center gap-2.5 rounded-card border bg-card px-3 py-2.5"><div className="flex -space-x-1.5">{agents.slice(0, 4).map((agent) => <AgentAvatar key={agent.id} tone={agentTone(agent.id)} className="size-6 rounded-control ring-2 ring-card" />)}</div><div className="min-w-0 flex-1"><p className="text-[11px] font-medium">Agent 与团队已就绪</p><p className="mt-0.5 text-[10px] text-muted-foreground">{agents.length} 个目标 · 统一目录</p></div><span className="size-1.5 rounded-pill bg-success" /></div>
    </aside>
  );
}
