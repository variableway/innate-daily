"use client";

import { Badge } from "@/components/ui/badge";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { PanelSectionTitle } from "./panel-section-title";

export function NotificationsPanel({ hasUnread, setHasUnread }: { hasUnread: boolean; setHasUnread: (value: boolean) => void }) {
  const items = [{ title: "选品调研已完成", text: "首款产品方向需要你确认", tone: "violet" as const, time: "09:41" }, { title: "产品研发交付了落地页", text: "点击查看最新的页面结构", tone: "yellow" as const, time: "09:38" }, { title: "电商运营完成了上架文案", text: "标题、关键词与详情页已就绪", tone: "orange" as const, time: "09:32" }];
  return <><div className="flex items-center justify-between"><Badge variant={hasUnread ? "default" : "secondary"}>{hasUnread ? "3 条未读" : "全部已读"}</Badge><button onClick={() => setHasUnread(false)} className="text-[10px] text-primary">全部标为已读</button></div><PanelSectionTitle>今天</PanelSectionTitle><div className="space-y-2">{items.map((item) => <button key={item.title} className="flex w-full items-start gap-3 rounded-card border p-3 text-left hover:bg-surface-hover"><AgentAvatar tone={item.tone} className="size-8" /><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="truncate text-[11px] font-medium">{item.title}</p>{hasUnread && <span className="size-1.5 shrink-0 rounded-pill bg-primary" />}</div><p className="mt-1 text-[10px] text-muted-foreground">{item.text}</p><p className="mt-2 text-[9px] text-muted-foreground">{item.time}</p></div></button>)}</div></>;
}
