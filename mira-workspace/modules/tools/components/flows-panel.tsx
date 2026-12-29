"use client";

import { Play, Workflow, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toneBackground } from "@/modules/workspace/components/agent-avatar";
import { cn } from "@/lib/utils";
import { PanelSectionTitle } from "./panel-section-title";

const flows = [{ name: "从选品到上架", description: "调研市场 → 产品定义 → 生成文案", steps: 3, tone: "violet" as const }, { name: "每周经营复盘", description: "整理数据 → 分析异常 → 生成周报", steps: 3, tone: "orange" as const }, { name: "用户反馈闭环", description: "归类反馈 → 产品评估 → 创建事项", steps: 4, tone: "cyan" as const }];

export function FlowsPanel({ onNotify }: { onNotify: (message: string) => void }) {
  return <><Button className="w-full" onClick={() => onNotify("空白工作流已创建")}><Workflow />创建一条工作流</Button><PanelSectionTitle>推荐工作流</PanelSectionTitle><div className="space-y-3">{flows.map((flow) => <div key={flow.name} className="rounded-card border p-4"><div className="flex items-start gap-3"><span className={cn("flex size-9 items-center justify-center rounded-control", toneBackground(flow.tone))}><Zap /></span><div><h3 className="text-[12px] font-medium">{flow.name}</h3><p className="mt-1 text-[10px] text-muted-foreground">{flow.description}</p></div></div><div className="mt-4 flex items-center border-t pt-3"><Badge variant="secondary">{flow.steps} 个步骤</Badge><Button variant="ghost" size="sm" className="ml-auto h-7" onClick={() => onNotify(`工作流「${flow.name}」已开始试运行`)}><Play />试运行</Button></div></div>)}</div></>;
}
