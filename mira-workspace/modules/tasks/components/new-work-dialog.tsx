"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { AgentTargetSelect } from "@/modules/members/components/agent-target-select";
import { useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";

export function NewWorkDialog({ onNotify, onOpenWork }: { onNotify: (message: string) => void; onOpenWork: (workId: string, agentId: string) => Promise<void> }) {
  const { agents, createWork } = useStandaloneRuntime();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [ownerAgentId, setOwnerAgentId] = useState("mira");
  const submit = async () => {
    if (!title.trim()) return;
    const work = createWork({ goal: title, ownerAgentId });
    setTitle("");
    setOpen(false);
    onNotify(`新事项「${work.goal}」已创建`);
    await onOpenWork(work.id, ownerAgentId);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="size-4" />新建事项</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>创建一个新事项</DialogTitle><DialogDescription>写下想完成的事，并选择负责的 Agent 或 Team。点击进入后会创建可继续对话的 WorkSession。</DialogDescription></DialogHeader>
        <form onSubmit={(event) => { event.preventDefault(); void submit(); }} className="space-y-4">
          <label className="block space-y-2 text-xs font-medium">事项名称<Input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="例如：整理下周新品发布计划" className="mt-2" /></label>
          <div className="flex items-center justify-between gap-3 text-xs font-medium"><span>执行目标</span><AgentTargetSelect agents={agents} value={ownerAgentId} onChange={setOwnerAgentId} label="事项执行目标" /></div>
          <DialogFooter><DialogClose asChild><Button type="button" variant="ghost">取消</Button></DialogClose><Button type="submit" disabled={!title.trim()}>创建事项</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
