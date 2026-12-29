"use client";

import { ArrowRight, FileText, Globe2, Keyboard, Sparkles, WandSparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PanelSectionTitle } from "./panel-section-title";

export function ExplorePanel({ onNotify }: { onNotify: (message: string) => void }) {
  const items = [{ title: "独立开发者工具箱", tag: "效率", icon: Keyboard }, { title: "小红书内容创作团队", tag: "内容", icon: WandSparkles }, { title: "跨境竞品情报助手", tag: "电商", icon: Globe2 }, { title: "每周个人知识复盘", tag: "学习", icon: FileText }];
  return <><div className="relative overflow-hidden rounded-panel bg-primary p-5 text-primary-foreground"><Sparkles className="absolute -right-3 -top-3 size-20 opacity-10" /><Badge className="bg-primary-foreground/15 text-primary-foreground">本周精选</Badge><h3 className="mt-4 text-lg font-semibold">一个人，也能开一家店</h3><p className="mt-2 text-[11px] leading-5 text-primary-foreground/75">看看一套电商助手团队如何完成选品、上新和日常运营。</p><button onClick={() => onNotify("精选案例已加入你的工作区")} className="mt-5 flex items-center gap-1 text-[11px] font-medium">查看案例<ArrowRight /></button></div><PanelSectionTitle>发现更多可能</PanelSectionTitle><div className="space-y-2">{items.map((item) => <button key={item.title} onClick={() => onNotify(`已收藏「${item.title}」`)} className="flex w-full items-center gap-3 rounded-card border p-3 text-left hover:bg-surface-hover"><span className="flex size-8 items-center justify-center rounded-control bg-secondary text-subtle-foreground"><item.icon /></span><span className="flex-1 text-[12px] font-medium">{item.title}</span><Badge variant="secondary">{item.tag}</Badge></button>)}</div></>;
}
