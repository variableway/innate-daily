"use client";

import { useState } from "react";
import { Bell, Bot, CircleHelp, Compass, FileText, Gift, LayoutGrid, Maximize2, Minimize2, Settings2, Workflow, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ToolView } from "@/modules/workspace/lib/types";
import { AgentsPanel } from "./agents-panel";
import { AppsPanel } from "./apps-panel";
import { ArtifactPanel } from "./artifact-panel";
import { BenefitsPanel } from "./benefits-panel";
import { ExplorePanel } from "./explore-panel";
import { FlowsPanel } from "./flows-panel";
import { HelpPanel } from "./help-panel";
import { NotificationsPanel } from "./notifications-panel";
import { SettingsPanel } from "./settings-panel";

const panelMeta = {
  agents: { title: "AI 助手与团队", subtitle: "统一 AgentProfile 目录", icon: Bot },
  flows: { title: "工作编排", subtitle: "把多个助手串成一条工作流", icon: Workflow },
  explore: { title: "探索", subtitle: "看看别人都在用助手做什么", icon: Compass },
  apps: { title: "应用与连接", subtitle: "把常用的工具接入工作区", icon: LayoutGrid },
  benefits: { title: "新人福利", subtitle: "一些小礼物，帮你轻松开始", icon: Gift },
  notifications: { title: "通知", subtitle: "需要你关注的新消息", icon: Bell },
  settings: { title: "偏好设置", subtitle: "让工作区更适合你的习惯", icon: Settings2 },
  help: { title: "使用帮助", subtitle: "从第一件事开始认识 Mira", icon: CircleHelp },
  artifact: { title: "宠物饮水机亚马逊选品调研", subtitle: "Mira Bot · 选品调研交付", icon: FileText },
};

export function ToolPanel({ tool, onClose, onNotify, onContact, theme, setTheme, hasUnread, setHasUnread }: { tool: ToolView; onClose: () => void; onNotify: (message: string) => void; onContact: (agentId: string) => void; theme: "light" | "dark"; setTheme: (theme: "light" | "dark") => void; hasUnread: boolean; setHasUnread: (value: boolean) => void }) {
  const [expanded, setExpanded] = useState(false);
  const meta = panelMeta[tool];
  return (
    <aside className="panel-enter relative z-20 flex h-full shrink-0 flex-col overflow-hidden rounded-panel border bg-card shadow-panel transition-[width] duration-200" style={{ width: expanded ? "min(540px, calc(100vw - 7rem))" : "min(360px, calc(100vw - 7rem))" }}>
      <header className="flex h-[68px] shrink-0 items-center gap-3 border-b px-4"><span className="flex size-8 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary"><meta.icon /></span><div className="min-w-0 flex-1"><h2 className="truncate text-[13px] font-semibold">{meta.title}</h2><p className="mt-1 truncate text-[10px] text-muted-foreground">{meta.subtitle}</p></div><Button variant="ghost" size="icon-sm" aria-label={expanded ? "收起面板" : "展开面板"} onClick={() => setExpanded((value) => !value)}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button><Button variant="ghost" size="icon-sm" aria-label="关闭面板" onClick={onClose}><X /></Button></header>
      {tool === "artifact" ? <ArtifactPanel onNotify={onNotify} /> : <ScrollArea className="min-h-0 flex-1"><div key={tool} className="p-4 page-enter">
        {tool === "agents" && <AgentsPanel onContact={onContact} />}
        {tool === "flows" && <FlowsPanel onNotify={onNotify} />}
        {tool === "explore" && <ExplorePanel onNotify={onNotify} />}
        {tool === "apps" && <AppsPanel onNotify={onNotify} />}
        {tool === "benefits" && <BenefitsPanel onNotify={onNotify} />}
        {tool === "notifications" && <NotificationsPanel hasUnread={hasUnread} setHasUnread={setHasUnread} />}
        {tool === "settings" && <SettingsPanel theme={theme} setTheme={setTheme} />}
        {tool === "help" && <HelpPanel onNotify={onNotify} />}
      </div></ScrollArea>}
    </aside>
  );
}
