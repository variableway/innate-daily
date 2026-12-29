"use client";

import { BarChart3, ExternalLink, Figma, Github, Globe2, Search, ShoppingBag, Smartphone } from "lucide-react";
import { PanelSectionTitle } from "./panel-section-title";

const apps = [{ name: "GitHub", description: "代码与仓库", icon: Github }, { name: "手机助手", description: "随时随地协作", icon: Smartphone }, { name: "Figma", description: "设计稿与评论", icon: Figma }, { name: "电商平台", description: "商品与订单", icon: ShoppingBag }, { name: "数据分析", description: "连接业务数据", icon: BarChart3 }, { name: "网页访问", description: "读取公开网页", icon: Globe2 }];

export function AppsPanel({ onNotify }: { onNotify: (message: string) => void }) {
  return <><div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><input className="h-9 w-full rounded-control border bg-card pl-9 pr-3 text-xs outline-none placeholder:text-muted-foreground focus:ring-3 focus:ring-ring" placeholder="搜索应用" /></div><PanelSectionTitle>全部应用</PanelSectionTitle><div className="grid grid-cols-2 gap-3">{apps.map((app) => <button key={app.name} onClick={() => onNotify(`${app.name}连接设置已打开`)} className="rounded-card border p-4 text-left transition-all hover:border-border-strong hover:shadow-xs"><app.icon className="size-5 text-subtle-foreground" /><p className="mt-3 text-[12px] font-medium">{app.name}</p><p className="mt-1 text-[10px] text-muted-foreground">{app.description}</p><p className="mt-3 flex items-center gap-1 text-[10px] text-primary">连接<ExternalLink className="size-3" /></p></button>)}</div></>;
}
