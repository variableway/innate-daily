"use client";

import { useRef, useState } from "react";
import { MousePointer2, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AgentTargetSelect } from "@/modules/members/components/agent-target-select";
import { useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";
import type { PendingElementSelection } from "../lib/annotations";

export function AnnotationEditor({ pending, onCancel, onSave }: { pending: PendingElementSelection; onCancel: () => void; onSave: (comment: string, send: boolean, targetAgentId: string) => Promise<void> }) {
  const { agents } = useStandaloneRuntime();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [comment, setComment] = useState("");
  const [targetAgentId, setTargetAgentId] = useState("mira");
  const [sending, setSending] = useState(false);
  const save = async (send: boolean) => {
    setSending(true);
    try {
      await onSave(comment, send, targetAgentId);
    } catch {
      // BrowserPage reports the error; keeping this editor open supports retry.
    } finally {
      setSending(false);
    }
  };
  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onCancel(); return; }
    if (event.key !== "Tab") return;
    const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("textarea, select, button:not([disabled]), [tabindex='0']") ?? []);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };

  return (
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="annotation-editor-title" aria-describedby="annotation-editor-description" onKeyDown={trapFocus} className="absolute z-30 w-[350px] max-w-[calc(100%-24px)] rounded-popover border bg-popover p-4 text-popover-foreground shadow-panel page-enter" style={{ left: pending.left, top: pending.top }}>
      <div className="flex items-center gap-2"><span className="flex size-7 items-center justify-center rounded-control bg-primary-soft text-primary"><MousePointer2 className="size-3.5" /></span><div className="min-w-0 flex-1"><p id="annotation-editor-title" className="text-[11px] font-medium">添加页面标注</p><p className="mt-0.5 truncate font-mono text-[9px] text-muted-foreground">{pending.selector}</p></div><Button variant="ghost" size="icon-sm" className="size-6" onClick={onCancel} aria-label="取消标注"><X /></Button></div>
      <div id="annotation-editor-description" className="mt-3 rounded-control bg-sidebar px-3 py-2 text-[10px] leading-4 text-muted-foreground"><span className="mr-1.5 rounded bg-secondary px-1.5 py-0.5 font-mono text-[9px] text-subtle-foreground">{pending.tagName}</span>{pending.snippet}</div>
      <Textarea autoFocus value={comment} onChange={(event) => setComment(event.target.value)} placeholder="写下你的评论或修改要求…" className="mt-3 min-h-16 rounded-control border bg-card px-3 text-[11px]" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><AgentTargetSelect agents={agents} value={targetAgentId} onChange={setTargetAgentId} label="标注发送目标" /><span className="text-[9px] text-muted-foreground">归属 work-browser-review</span></div>
      <div className="mt-3 flex flex-wrap items-center justify-end gap-2"><Button variant="ghost" size="sm" disabled={sending} onClick={() => void save(false)}>保存记录</Button><Button size="sm" disabled={sending} onClick={() => void save(true)}><Send className="size-3.5" />保存并发送</Button></div>
    </div>
  );
}
