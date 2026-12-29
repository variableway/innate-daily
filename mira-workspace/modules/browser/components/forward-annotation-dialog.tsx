"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import type { BrowserAnnotation } from "@mira/core";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AgentTargetSelect } from "@/modules/members/components/agent-target-select";
import { useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";

export function ForwardAnnotationDialog({ annotation, onClose, onForward }: { annotation: BrowserAnnotation | null; onClose: () => void; onForward: (annotation: BrowserAnnotation, targetAgentId: string) => Promise<void> }) {
  const { agents } = useStandaloneRuntime();
  const [targetAgentId, setTargetAgentId] = useState("mira");
  const [sending, setSending] = useState(false);
  useEffect(() => { if (annotation) setTargetAgentId("mira"); }, [annotation]);
  const forward = async () => {
    if (!annotation) return;
    setSending(true);
    try {
      await onForward(annotation, targetAgentId);
      onClose();
    } catch {
      // BrowserPage reports the error. The dialog intentionally remains open.
    } finally {
      setSending(false);
    }
  };
  return (
    <Dialog open={Boolean(annotation)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>发送网页标注</DialogTitle><DialogDescription>选择目标 Agent 或 Team。标注仍归属 work-browser-review，只切换该 Work 的执行会话。</DialogDescription></DialogHeader>
        {annotation && <div className="rounded-card bg-sidebar p-3"><p className="text-[11px] font-medium">{annotation.pageTitle} · {annotation.tagName}</p><p className="mt-2 text-[11px] leading-5 text-muted-foreground">{annotation.comment}</p></div>}
        <div className="flex items-center justify-between gap-3 text-xs font-medium"><span>目标 Agent / Team</span><AgentTargetSelect agents={agents} value={targetAgentId} onChange={setTargetAgentId} label="标注转发目标" /></div>
        <DialogFooter><Button variant="ghost" disabled={sending} onClick={onClose}>取消</Button><Button disabled={sending} onClick={() => void forward()}><Send className="size-4" />确认发送</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
