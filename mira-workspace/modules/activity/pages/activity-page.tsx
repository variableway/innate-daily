"use client";

import { useMemo, useState } from "react";
import { Activity, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { ModuleHeader } from "@/modules/workspace/components/module-header";
import { ModulePageFrame } from "@/modules/workspace/components/module-page";
import { agentTone } from "@/modules/workspace/lib/agent-view";
import { useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";
import { projectActivity } from "../lib/event-view";
import { cn } from "@/lib/utils";

export function ActivityPage({ onOpenWork }: { onOpenWork: (workId: string, agentId: string) => Promise<void> }) {
  const { events, works, agents } = useStandaloneRuntime();
  const [readKeys, setReadKeys] = useState<Set<string>>(() => new Set());
  const items = useMemo(() => projectActivity(events, works, agents, readKeys), [agents, events, readKeys, works]);
  const unreadCount = items.filter((item) => item.unread).length;
  const markAllRead = () => setReadKeys((current) => new Set([...current, ...items.map((item) => item.key)]));

  return (
    <ModulePageFrame header={<ModuleHeader title="动态" description="由真实 Work、消息和标注事件生成，可回到对应执行现场" icon={Activity} />}>
      <Card className="p-4 sm:p-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div><h3 className="text-sm font-semibold">Work 事件</h3><p className="mt-1 text-[11px] text-muted-foreground">{items.length} 条真实动态 · {unreadCount} 条未读</p></div>
          <Button variant="outline" size="sm" disabled={unreadCount === 0} onClick={markAllRead}><Check />{unreadCount === 0 ? "全部已读" : `全部标为已读（${unreadCount}）`}</Button>
        </div>
        <div className="relative space-y-0 before:absolute before:bottom-5 before:left-[19px] before:top-5 before:w-px before:bg-border">
          {items.map((item) => (
            <button key={item.key} data-event-key={item.key} onClick={() => void onOpenWork(item.workId, item.agentId)} className="group relative flex w-full gap-3 rounded-card px-1 py-4 text-left hover:bg-surface-hover sm:gap-4">
              <AgentAvatar tone={agentTone(item.agentId)} className="z-10 size-8 ring-4 ring-card" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-3"><p className="text-[13px] font-medium">{item.title}</p><span className="ml-auto shrink-0 text-[10px] text-muted-foreground">{new Date(item.occurredAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false })}</span></div>
                <p className="mt-2 line-clamp-2 text-[12px] leading-5 text-muted-foreground">{item.detail}</p>
                <p className="mt-2 flex items-center gap-2 text-[10px] text-muted-foreground"><span className={cn("size-1.5 rounded-pill", item.unread ? "bg-primary" : "bg-border-strong")} />{item.unread ? "未读 · " : ""}进入 {item.workId}</p>
              </div>
            </button>
          ))}
        </div>
        {items.length === 0 && <div className="py-20 text-center"><Activity className="mx-auto size-6 text-muted-foreground" /><p className="mt-3 text-sm font-medium">还没有 Work 动态</p><p className="mt-2 text-xs text-muted-foreground">新建事项、进入 Focused Work 或转发标注后，事件会出现在这里。</p></div>}
      </Card>
    </ModulePageFrame>
  );
}
