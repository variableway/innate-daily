"use client";

import { ArrowUpRight, Code2, FileText, Flag, GitCompare, Github, ListTodo, MessagesSquare, Paperclip, Sparkles, UsersRound, WandSparkles, Workflow } from "lucide-react";
import type { ToolView, WorkspaceView } from "@/modules/workspace/lib/types";
import { cn } from "@/lib/utils";

const promptCards = [
  { title: "修一个报错", description: "帮我找到这个报错的原因，修好后跑一遍测试。", prompt: "帮我定位并修复这个报错，修好后跑一遍测试：", footer: "进度在「事项」", icon: Code2, iconClass: "bg-agent-violet-soft text-agent-violet" },
  { title: "两个智能体比一比", description: "让两个智能体各做一版，并排给我看差异。", prompt: "让两个智能体分别完成同一个方案，并并排比较两个版本：", footer: "在「会话」并排看", icon: GitCompare, iconClass: "bg-agent-pink-soft text-agent-pink" },
  { title: "建几个专属助手", description: "按我的工作需要，建两三个名字和职责清晰的助手。", prompt: "我希望你帮我建几个专属助手，先听听我的工作：", footer: "在「成员」找到它们", icon: WandSparkles, iconClass: "bg-agent-orange-soft text-agent-orange" },
];
const quickLinks = [{ label: "事项", icon: ListTodo, view: "tasks" as WorkspaceView }, { label: "文件", icon: FileText, view: "files" as WorkspaceView }, { label: "自动化", icon: Workflow, view: "automations" as WorkspaceView }, { label: "会话", icon: MessagesSquare, view: "messages" as WorkspaceView }];

export function MiraHome({ onSelectPrompt, onNavigate, onOpenTool, onNotify }: { onSelectPrompt: (prompt: string) => void; onNavigate: (view: WorkspaceView) => void; onOpenTool: (tool: ToolView) => void; onNotify: (message: string) => void }) {
  return (
    <div className="flex min-h-full items-center justify-center px-4 pb-36 pt-12 page-enter sm:px-8">
      <div className="w-full max-w-[750px]">
        <div className="mb-8"><div className="mb-4 flex size-11 items-center justify-center rounded-panel bg-primary-soft text-primary"><Sparkles className="size-5" /></div><h2 className="text-[26px] font-semibold tracking-[-0.03em]">你说一件事，我来安排</h2><p className="mt-3 text-[13px] leading-6 text-muted-foreground">我把活分给合适的助手，几个同时干，做完回来告诉你。</p></div>
        <div className="mb-3 flex items-center justify-between"><p className="text-[11px] text-muted-foreground">试试这样交给我</p><button onClick={() => onNotify("当前偏好：写代码，可直接点击修改")} className="text-[10px] text-muted-foreground hover:text-foreground">按你选的：写代码 <span className="ml-1 text-subtle-foreground">改</span></button></div>
        <div className="grid gap-3 md:grid-cols-3">{promptCards.map((card) => <button key={card.title} onClick={() => onSelectPrompt(card.prompt)} className="group rounded-panel border bg-card p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card"><div className="flex items-center gap-2.5"><span className={cn("flex size-8 items-center justify-center rounded-control", card.iconClass)}><card.icon className="size-4" /></span><span className="text-[12px] font-medium">{card.title}</span></div><p className="mt-3 min-h-10 text-[11px] leading-5 text-muted-foreground">{card.description}</p><p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted-foreground group-hover:text-accent-foreground"><ArrowUpRight className="size-3" />{card.footer}</p></button>)}</div>
        <div className="mt-7 space-y-3 text-[11px]"><div className="flex flex-wrap items-center gap-x-5 gap-y-3"><span className="text-muted-foreground">做完的东西在</span>{quickLinks.map((link) => <button key={link.label} onClick={() => onNavigate(link.view)} className="flex items-center gap-1.5 text-subtle-foreground hover:text-primary"><link.icon className="size-3.5" />{link.label}</button>)}</div><div className="flex flex-wrap items-center gap-x-5 gap-y-3"><span className="text-muted-foreground">还可以</span><button onClick={() => onNotify("GitHub 连接设置已打开")} className="flex items-center gap-1.5 text-subtle-foreground hover:text-primary"><Github className="size-3.5" />连上 GitHub</button><button onClick={() => onOpenTool("apps")} className="flex items-center gap-1.5 text-subtle-foreground hover:text-primary"><Paperclip className="size-3.5" />手机上也能用</button><button onClick={() => onOpenTool("agents")} className="flex items-center gap-1.5 text-subtle-foreground hover:text-primary"><UsersRound className="size-3.5" />认识助手</button><button onClick={() => onOpenTool("help")} className="flex items-center gap-1.5 text-subtle-foreground hover:text-primary"><Flag className="size-3.5" />开始使用</button></div></div>
      </div>
    </div>
  );
}
