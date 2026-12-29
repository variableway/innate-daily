"use client";

import { useMemo, useState } from "react";
import { ArrowDownToLine, ChevronDown, File, FileImage, Files, FileSpreadsheet, FileText, Presentation, Search } from "lucide-react";
import { workspaceFiles } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AgentAvatar, toneBackground } from "@/modules/workspace/components/agent-avatar";
import { ModuleHeader } from "@/modules/workspace/components/module-header";
import { ModulePageFrame } from "@/modules/workspace/components/module-page";
import { cn } from "@/lib/utils";

const fileIcons = { 文档: FileText, 表格: FileSpreadsheet, 图片: FileImage, 演示: Presentation };

export function FilesPage({ onOpenArtifact, onNotify }: { onOpenArtifact: () => void; onNotify: (message: string) => void }) {
  const [query, setQuery] = useState("");
  const files = useMemo(() => workspaceFiles.filter((file) => file.name.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  return (
    <ModulePageFrame header={<ModuleHeader title="文件" description="助手和你共同完成的资料与交付物" icon={Files} action={<Button size="sm" onClick={() => onNotify("上传文件功能已准备好")}><File className="size-4" />上传文件</Button>} />}>
      <div className="flex items-center gap-3"><div className="relative max-w-sm flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索空间里的文件" className="bg-card pl-9" /></div><Button variant="outline" size="sm" className="ml-auto"><File className="size-4" />全部类型<ChevronDown className="size-3" /></Button></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{files.map((file) => { const Icon = fileIcons[file.kind]; return <Card key={file.id} className="group p-4 transition-all hover:-translate-y-0.5 hover:shadow-card"><button onClick={onOpenArtifact} className="flex w-full items-start gap-3 text-left"><span className={cn("flex size-11 shrink-0 items-center justify-center rounded-card", toneBackground(file.tone))}><Icon className="size-5" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium leading-5">{file.name}</span><span className="mt-1 block text-[10px] text-muted-foreground">{file.kind} · {file.size}</span></span></button><div className="mt-5 flex items-center border-t pt-3"><AgentAvatar tone={file.tone} className="size-5 rounded-control" /><span className="ml-1.5 text-[10px] text-muted-foreground">{file.owner}</span><span className="ml-auto text-[10px] text-muted-foreground">{file.updated}</span><Button variant="ghost" size="icon-sm" className="ml-1 size-6" aria-label="下载文件" onClick={() => onNotify(`已开始下载「${file.name}」`)}><ArrowDownToLine /></Button></div></Card>; })}</div>
      {files.length === 0 && <div className="py-24 text-center"><FileText className="mx-auto mb-3 size-7 text-muted-foreground" /><p className="text-sm font-medium">没有找到文件</p><p className="mt-1 text-xs text-muted-foreground">换一个关键词试试</p></div>}
    </ModulePageFrame>
  );
}
