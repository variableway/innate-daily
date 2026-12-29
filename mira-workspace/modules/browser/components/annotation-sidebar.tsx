"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Crosshair, Download, FileJson, MousePointer2, Pencil, Send, Trash2, X } from "lucide-react";
import type { BrowserAnnotation } from "@mira/core";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function AnnotationSidebar({
  annotations,
  pageAnnotations,
  activeAnnotationId,
  onLocate,
  onUpdate,
  onDelete,
  onSend,
  onExport,
  onClose,
  onStartAnnotation,
  canAnnotate,
}: {
  annotations: BrowserAnnotation[];
  pageAnnotations: BrowserAnnotation[];
  activeAnnotationId: string | null;
  onLocate: (annotation: BrowserAnnotation) => void;
  onUpdate: (id: string, changes: Partial<BrowserAnnotation>) => void;
  onDelete: (id: string) => void;
  onSend: (annotation: BrowserAnnotation) => void;
  onExport: (visible: BrowserAnnotation[]) => void;
  onClose: () => void;
  onStartAnnotation: () => void;
  canAnnotate: boolean;
}) {
  const [recordScope, setRecordScope] = useState<"current" | "all">("current");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState("");
  const visible = recordScope === "current" ? pageAnnotations : annotations;
  return (
    <aside className="absolute inset-y-0 right-0 z-40 flex w-[min(300px,90%)] shrink-0 flex-col border-l bg-card shadow-panel panel-enter lg:static lg:w-[300px] lg:shadow-none">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3"><div className="flex-1"><h3 className="text-[12px] font-medium">标注与评论</h3><p className="mt-0.5 text-[9px] text-muted-foreground">{annotations.length} 条记录 · 本地持久化</p></div><Button variant="ghost" size="icon-sm" title="导出 JSON" disabled={!visible.length} onClick={() => onExport(visible)}><Download /></Button><Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="关闭标注记录"><X /></Button></div>
      <div className="flex shrink-0 gap-1 border-b p-2"><button onClick={() => setRecordScope("current")} className={cn("flex-1 rounded-control px-3 py-2 text-[10px] text-muted-foreground", recordScope === "current" && "bg-secondary font-medium text-foreground")}>当前页面 {pageAnnotations.length}</button><button onClick={() => setRecordScope("all")} className={cn("flex-1 rounded-control px-3 py-2 text-[10px] text-muted-foreground", recordScope === "all" && "bg-secondary font-medium text-foreground")}>全部记录 {annotations.length}</button></div>
      <ScrollArea className="min-h-0 flex-1"><div className="space-y-2.5 p-3">
        {visible.map((annotation) => {
          const number = annotations.findIndex((item) => item.id === annotation.id) + 1;
          const editing = editingId === annotation.id;
          return <article key={annotation.id} className={cn("rounded-card border p-3", activeAnnotationId === annotation.id && "border-primary bg-primary-softer", annotation.resolved && "opacity-65")}>
            <button className="flex w-full items-start gap-2.5 text-left" onClick={() => onLocate(annotation)}><span className={cn("flex size-6 shrink-0 items-center justify-center rounded-control bg-primary text-[10px] font-semibold text-primary-foreground", annotation.resolved && "bg-success")}>{number}</span><span className="min-w-0 flex-1"><span className="flex items-center gap-1.5"><span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[9px] text-subtle-foreground">{annotation.tagName}</span>{annotation.resolved && <Badge variant="success">已解决</Badge>}<span className="ml-auto text-[9px] text-muted-foreground">{new Date(annotation.createdAt).toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" })}</span></span><span className="mt-2 line-clamp-2 text-[10px] leading-4 text-muted-foreground">{annotation.snippet}</span></span></button>
            <p className="mt-2 truncate font-mono text-[8px] text-muted-foreground">{annotation.selector}</p>
            {editing ? <div className="mt-3"><Textarea autoFocus value={editingComment} onChange={(event) => setEditingComment(event.target.value)} className="min-h-16 rounded-control border bg-card text-[10px]" /><div className="mt-2 flex justify-end gap-1"><Button size="sm" variant="ghost" className="h-7" onClick={() => setEditingId(null)}>取消</Button><Button size="sm" className="h-7" onClick={() => { onUpdate(annotation.id, { comment: editingComment.trim() || annotation.comment }); setEditingId(null); }}>保存评论</Button></div></div> : <p className="mt-3 rounded-control bg-sidebar px-2.5 py-2 text-[11px] leading-5 text-secondary-foreground">{annotation.comment}</p>}
            <div className="mt-2.5 flex items-center gap-0.5 border-t pt-2"><span className="mr-auto max-w-24 truncate text-[8px] text-muted-foreground">{annotation.pageTitle}</span><Button variant="ghost" size="icon-sm" className="size-6" title="定位元素" onClick={() => onLocate(annotation)}><Crosshair /></Button><Button variant="ghost" size="icon-sm" className="size-6" title="编辑评论" onClick={() => { setEditingId(annotation.id); setEditingComment(annotation.comment); }}><Pencil /></Button><Button variant="ghost" size="icon-sm" className="size-6" title="发送给 Agent/Team" onClick={() => onSend(annotation)}><Send /></Button><Button variant="ghost" size="icon-sm" className="size-6" title={annotation.resolved ? "重新打开" : "标为解决"} onClick={() => onUpdate(annotation.id, { resolved: !annotation.resolved })}>{annotation.resolved ? <Circle /> : <CheckCircle2 className="text-success" />}</Button><Button variant="ghost" size="icon-sm" className="size-6 hover:text-destructive" title="删除标注" onClick={() => onDelete(annotation.id)}><Trash2 /></Button></div>
          </article>;
        })}
        {visible.length === 0 && <div className="flex flex-col items-center px-5 py-16 text-center"><span className="flex size-11 items-center justify-center rounded-panel bg-primary-soft text-primary"><MousePointer2 className="size-5" /></span><h3 className="mt-4 text-[12px] font-medium">还没有页面标注</h3><p className="mt-2 text-[10px] leading-5 text-muted-foreground">点击上方「标注页面」，然后选择网页里的任意元素。评论和元素位置会一起保存。</p><Button variant="outline" size="sm" className="mt-4" disabled={!canAnnotate} onClick={onStartAnnotation}><MousePointer2 />开始第一条标注</Button></div>}
      </div></ScrollArea>
      <div className="flex h-9 shrink-0 items-center border-t px-3 text-[9px] text-muted-foreground"><FileJson className="mr-1.5 size-3" />支持评论编辑、元素定位与 JSON 导出</div>
    </aside>
  );
}
