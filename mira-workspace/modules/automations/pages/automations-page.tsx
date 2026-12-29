"use client";

import { useState } from "react";
import { Clock3, MoreHorizontal, Play, Plus, Workflow, Zap } from "lucide-react";
import { initialAutomations } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { toneBackground } from "@/modules/workspace/components/agent-avatar";
import { ModuleHeader } from "@/modules/workspace/components/module-header";
import { ModulePageFrame } from "@/modules/workspace/components/module-page";
import { cn } from "@/lib/utils";

export function AutomationsPage({ onNotify }: { onNotify: (message: string) => void }) {
  const [automations, setAutomations] = useState(initialAutomations);
  return (
    <ModulePageFrame header={<ModuleHeader title="自动化" description="让重复的工作按计划自动完成" icon={Zap} action={<Button size="sm" onClick={() => onNotify("新建自动化功能已准备好")}><Plus className="size-4" />新建自动化</Button>} />}>
      <div className="mb-6 flex items-center justify-between rounded-panel border bg-primary-softer p-5"><div><Badge>本周运行概览</Badge><h3 className="mt-3 text-lg font-semibold">自动化已为你节省约 6.5 小时</h3><p className="mt-1.5 text-xs text-muted-foreground">共运行 218 次，所有任务均已完成。</p></div><div className="hidden size-12 items-center justify-center rounded-panel bg-primary-soft text-primary sm:flex"><Zap className="size-6" /></div></div>
      <div className="grid gap-4 lg:grid-cols-2">{automations.map((automation) => <Card key={automation.id} className="p-5"><div className="flex items-start gap-3"><span className={cn("flex size-10 items-center justify-center rounded-card", toneBackground(automation.tone))}><Workflow className="size-[18px]" /></span><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h3 className="truncate text-sm font-semibold">{automation.name}</h3>{automation.enabled && <span className="size-1.5 rounded-pill bg-success" />}</div><p className="mt-1 text-[10px] text-muted-foreground">{automation.schedule} · 已运行 {automation.runs} 次</p></div><Switch checked={automation.enabled} aria-label={`${automation.enabled ? "停用" : "启用"}${automation.name}`} onCheckedChange={(checked) => setAutomations((current) => current.map((item) => item.id === automation.id ? { ...item, enabled: checked } : item))} /></div><p className="mt-4 text-[12px] leading-6 text-muted-foreground">{automation.description}</p><div className="mt-4 flex items-center border-t pt-4"><span className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><Clock3 className="size-3.5" />下次运行：{automation.enabled ? automation.schedule : "已暂停"}</span><Button variant="ghost" size="sm" className="ml-auto h-7" onClick={() => onNotify(`「${automation.name}」已开始运行`)}><Play />立即运行</Button><Button variant="ghost" size="icon-sm" className="size-7" aria-label="自动化设置"><MoreHorizontal /></Button></div></Card>)}</div>
    </ModulePageFrame>
  );
}
