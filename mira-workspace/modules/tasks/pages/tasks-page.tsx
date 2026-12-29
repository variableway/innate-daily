"use client";

import { CheckCircle2, CircleDashed, Clock3, ListChecks } from "lucide-react";
import type { WorkItem } from "@mira/core";
import { Card } from "@/components/ui/card";
import { ModuleHeader } from "@/modules/workspace/components/module-header";
import { ModulePageFrame } from "@/modules/workspace/components/module-page";
import { cn } from "@/lib/utils";
import { NewWorkDialog } from "../components/new-work-dialog";
import { WorkList } from "../components/work-list";

export function TasksPage({ works, onOpenWork, onNotify }: { works: WorkItem[]; onOpenWork: (workId: string, agentId: string) => Promise<void>; onNotify: (message: string) => void }) {
  const stats = [
    { label: "全部事项", value: works.length, icon: ListChecks, className: "bg-primary-soft text-primary" },
    { label: "正在进行", value: works.filter((work) => work.status === "running").length, icon: CircleDashed, className: "bg-agent-cyan-soft text-agent-cyan" },
    { label: "等待确认", value: works.filter((work) => work.status === "waiting_user").length, icon: Clock3, className: "bg-warning-soft text-warning" },
    { label: "已经完成", value: works.filter((work) => work.status === "completed").length, icon: CheckCircle2, className: "bg-success-soft text-success" },
  ];
  return (
    <ModulePageFrame header={<ModuleHeader title="事项" description="从目标进入真实执行状态，而不只是查看任务详情" icon={ListChecks} action={<NewWorkDialog onNotify={onNotify} onOpenWork={onOpenWork} />} />}>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <Card key={stat.label} className="flex items-center gap-4 p-4"><span className={cn("flex size-10 items-center justify-center rounded-card", stat.className)}><stat.icon className="size-[18px]" /></span><div><p className="text-[11px] text-muted-foreground">{stat.label}</p><p className="mt-1 text-2xl font-semibold tracking-tight">{stat.value}</p></div></Card>)}</div>
      <WorkList works={works} onOpenWork={onOpenWork} />
    </ModulePageFrame>
  );
}
