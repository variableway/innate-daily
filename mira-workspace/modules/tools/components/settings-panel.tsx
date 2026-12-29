"use client";

import { useState } from "react";
import { Check, Moon, Sun } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { cn } from "@/lib/utils";
import { PanelSectionTitle } from "./panel-section-title";

export function SettingsPanel({ theme, setTheme }: { theme: "light" | "dark"; setTheme: (theme: "light" | "dark") => void }) {
  const [compact, setCompact] = useState(false);
  const [sound, setSound] = useState(true);
  return <><PanelSectionTitle>外观</PanelSectionTitle><div className="grid grid-cols-2 gap-3"><button onClick={() => setTheme("light")} className={cn("rounded-card border p-3 text-left", theme === "light" && "border-primary ring-2 ring-ring")}><span className="flex h-16 items-center justify-center rounded-control bg-sidebar"><Sun className="text-warning" /></span><span className="mt-2 flex items-center justify-between text-[11px] font-medium">浅色{theme === "light" && <Check className="text-primary" />}</span></button><button onClick={() => setTheme("dark")} className={cn("rounded-card border p-3 text-left", theme === "dark" && "border-primary ring-2 ring-ring")}><span className="flex h-16 items-center justify-center rounded-control bg-foreground"><Moon className="text-background" /></span><span className="mt-2 flex items-center justify-between text-[11px] font-medium">深色{theme === "dark" && <Check className="text-primary" />}</span></button></div><PanelSectionTitle>工作区</PanelSectionTitle><div className="divide-y rounded-card border px-3"><div className="flex items-center gap-3 py-4"><div className="flex-1"><p className="text-[11px] font-medium">紧凑布局</p><p className="mt-1 text-[9px] text-muted-foreground">在屏幕中显示更多内容</p></div><Switch checked={compact} onCheckedChange={setCompact} /></div><div className="flex items-center gap-3 py-4"><div className="flex-1"><p className="text-[11px] font-medium">完成时提示音</p><p className="mt-1 text-[9px] text-muted-foreground">助手交付结果时播放</p></div><Switch checked={sound} onCheckedChange={setSound} /></div></div><PanelSectionTitle>关于</PanelSectionTitle><div className="rounded-card border p-4"><div className="flex items-center gap-2"><AgentAvatar className="size-7" /><p className="text-[12px] font-medium">Mira Workspace</p></div><p className="mt-3 text-[10px] text-muted-foreground">Version 0.1.0 · Made for focused collaboration</p></div></>;
}
