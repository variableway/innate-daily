"use client";

import { ChevronRight, FileText, MousePointer2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PanelSectionTitle } from "./panel-section-title";

export function HelpPanel({ onNotify }: { onNotify: (message: string) => void }) {
  return <><div className="rounded-panel bg-primary-softer p-4"><h3 className="text-[13px] font-semibold">从一句话开始</h3><p className="mt-2 text-[11px] leading-5 text-muted-foreground">不用学习复杂指令。说出你想完成的事，Mira 会追问必要的信息，再安排助手。</p><Button size="sm" className="mt-4" onClick={() => onNotify("新手引导已开始")}><MousePointer2 />开始新手引导</Button></div><PanelSectionTitle>常用指南</PanelSectionTitle><div className="space-y-2">{["如何创建一个专属助手", "怎样查看事项与交付文件", "把多个助手编成工作流", "连接 GitHub 与其他应用"].map((item) => <button key={item} onClick={() => onNotify(`正在打开：${item}`)} className="flex w-full items-center gap-3 rounded-card border p-3 text-left text-[11px] hover:bg-surface-hover"><FileText className="text-muted-foreground" /><span className="flex-1">{item}</span><ChevronRight className="text-muted-foreground" /></button>)}</div><PanelSectionTitle>快捷键</PanelSectionTitle><div className="space-y-3 rounded-card border p-4 text-[10px]"><div className="flex items-center justify-between"><span className="text-muted-foreground">发送消息</span><kbd className="rounded-md bg-secondary px-2 py-1">Enter</kbd></div><div className="flex items-center justify-between"><span className="text-muted-foreground">消息换行</span><kbd className="rounded-md bg-secondary px-2 py-1">Shift + Enter</kbd></div><div className="flex items-center justify-between"><span className="text-muted-foreground">搜索消息</span><kbd className="rounded-md bg-secondary px-2 py-1">⌘ K</kbd></div></div></>;
}
