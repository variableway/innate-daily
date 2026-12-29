"use client";

import { Check, ChevronRight, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import { PanelSectionTitle } from "./panel-section-title";

export function BenefitsPanel({ onNotify }: { onNotify: (message: string) => void }) {
  const tasks = [{ title: "认识空间里的助手", done: true }, { title: "交给 Mira 第一件事", done: false }, { title: "邀请一位成员加入", done: false }];
  return <><div className="rounded-panel border bg-warning-soft p-5 text-center"><span className="mx-auto flex size-12 items-center justify-center rounded-panel bg-card text-warning shadow-xs"><Gift /></span><h3 className="mt-4 text-base font-semibold">欢迎加入 Mira</h3><p className="mx-auto mt-2 max-w-60 text-[11px] leading-5 text-muted-foreground">完成新手任务，解锁专属助手模板和更多协作额度。</p></div><PanelSectionTitle>新手任务 · 1/3</PanelSectionTitle><div className="space-y-2">{tasks.map((task) => <button key={task.title} onClick={() => !task.done && onNotify(`已为你定位到：${task.title}`)} className="flex w-full items-center gap-3 rounded-card border p-3 text-left hover:bg-surface-hover"><span className={cn("flex size-5 items-center justify-center rounded-pill border", task.done && "border-success bg-success text-primary-foreground")}>{task.done && <Check />}</span><span className={cn("flex-1 text-[11px]", task.done && "text-muted-foreground line-through")}>{task.title}</span>{!task.done && <ChevronRight />}</button>)}</div></>;
}
