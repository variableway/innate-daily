"use client";

import { useState } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import type { WorkItem } from "@mira/core";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { agentTone } from "@/modules/workspace/lib/agent-view";
import { cn } from "@/lib/utils";
import { workSchedules, workStatusLabels, workStatusVariant } from "../lib/work-view";

const filters = ["全部", "进行中", "待确认", "已完成"];

export function WorkList({ works, onOpenWork }: { works: WorkItem[]; onOpenWork: (workId: string, agentId: string) => Promise<void> }) {
  const [filter, setFilter] = useState("全部");
  const filtered = filter === "全部" ? works : works.filter((work) => workStatusLabels[work.status] === filter);
  return (
    <Card className="mt-6 overflow-hidden">
      <div className="flex items-center justify-between border-b px-5 py-4"><div><h3 className="text-sm font-semibold">工作清单</h3><p className="mt-1 text-[11px] text-muted-foreground">点击进入 Focused Work，创建或恢复执行会话</p></div><div className="flex gap-1 rounded-control bg-secondary p-1">{filters.map((item) => <button key={item} onClick={() => setFilter(item)} className={cn("rounded-md px-3 py-1.5 text-[11px] text-muted-foreground", filter === item && "bg-card font-medium text-foreground shadow-xs")}>{item}</button>)}</div></div>
      <div className="divide-y">
        {filtered.map((work) => (
          <button key={work.id} data-work-id={work.id} onClick={() => void onOpenWork(work.id, work.ownerAgentId)} className="group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-hover">
            <AgentAvatar tone={agentTone(work.ownerAgentId)} className="size-9" />
            <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="truncate text-[13px] font-medium">{work.goal}</p><Badge variant={workStatusVariant(work.status)} className="shrink-0">{workStatusLabels[work.status]}</Badge></div><p className="mt-1.5 text-[11px] text-muted-foreground">{work.project} · {work.ownerAgentId}{work.activeSessionId ? " · 会话已建立" : ""}</p></div>
            <div className="hidden w-32 md:block"><div className="mb-1.5 flex justify-between text-[10px] text-muted-foreground"><span>进度</span><span>{work.progress}%</span></div><div className="h-1.5 overflow-hidden rounded-pill bg-secondary"><div className={cn("h-full rounded-pill", work.status === "completed" ? "bg-success" : "bg-primary")} style={{ width: `${work.progress}%` }} /></div></div>
            <div className="hidden w-24 text-right text-[10px] text-muted-foreground lg:block"><CalendarDays className="mb-1 ml-auto size-3.5" />{workSchedules[work.id] ?? "尚未安排"}</div>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </button>
        ))}
        {filtered.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground">这个分类里还没有事项</p>}
      </div>
    </Card>
  );
}
