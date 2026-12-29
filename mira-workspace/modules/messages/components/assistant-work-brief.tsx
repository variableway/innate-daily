"use client";

import { Check, ChevronRight, FileText, ListTodo } from "lucide-react";
import type { AgentProfile } from "@mira/core";
import { Badge } from "@/components/ui/badge";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { agentKindLabel, agentTone } from "@/modules/workspace/lib/agent-view";

export function AssistantWorkBrief({ agent, onSelectPrompt, onOpenArtifact }: { agent: AgentProfile; onSelectPrompt: (prompt: string) => void; onOpenArtifact: () => void }) {
  const suggestions = agent.id === "commerce" ? ["帮我把这款保温杯的淘宝标题和详情页文案写一下", "双 11 想冲 50 万，出个活动方案", "看看这周哪些 SKU 要补货"] : ["继续深入分析这个方向", "把结论整理成一份可分享的文档", "根据结果安排下一步工作"];
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3"><AgentAvatar tone={agentTone(agent.id)} className="size-8" /><div className="max-w-[86%]"><div className="mb-2 flex items-center gap-2 text-[10px] text-muted-foreground"><span>{agent.name}</span><Badge variant="secondary">{agentKindLabel(agent)}</Badge><span>09:41</span></div><div className="rounded-card rounded-tl-md bg-sidebar px-4 py-3 text-[12px] leading-6 text-secondary-foreground">你好，我是{agent.name}。{agent.description}。你可以直接把目标、资料或链接发给我。</div></div></div>
      <div className="ml-11 overflow-hidden rounded-panel border bg-card shadow-xs"><div className="flex items-center justify-between border-b bg-primary-softer px-4 py-3"><div className="flex items-center gap-2 text-[12px] font-medium"><span className="flex size-6 items-center justify-center rounded-control bg-primary-soft text-primary"><ListTodo className="size-3.5" /></span>开工前</div><Badge variant="warning">待你选择</Badge></div><div className="p-4"><p className="text-[12px] leading-6 text-secondary-foreground">开工前先知道一件事，知道得越多，做出来越像你要的：</p><p className="mt-2 text-[12px]">1. 这项工作要在哪个平台使用，有没有参考资料和明确目标？</p><p className="mt-2 text-[11px] leading-5 text-muted-foreground">直接在下面回我就行，发图片、文件也可以；不知道的先跳过，我按常见的做法先做。</p><div className="mt-4 space-y-2">{suggestions.map((suggestion) => <button key={suggestion} onClick={() => onSelectPrompt(suggestion)} className="flex w-full items-center gap-2 rounded-control border px-3 py-2.5 text-left text-[11px] text-secondary-foreground hover:bg-surface-hover"><span className="size-3 rounded-pill border border-border-strong" />{suggestion}</button>)}</div></div></div>
      <button onClick={onOpenArtifact} className="ml-11 flex w-[calc(100%-2.75rem)] items-center gap-3 rounded-card border bg-card p-3 text-left shadow-xs hover:bg-surface-hover"><span className="flex size-9 items-center justify-center rounded-control bg-success-soft text-success"><FileText className="size-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[12px] font-medium">宠物饮水机亚马逊选品调研</span><span className="mt-1 block text-[10px] text-muted-foreground">Mira Bot 替你交过来的交付文档</span></span><Badge variant="success"><Check className="size-3" />已完成</Badge><ChevronRight className="size-4 text-muted-foreground" /></button>
    </div>
  );
}
