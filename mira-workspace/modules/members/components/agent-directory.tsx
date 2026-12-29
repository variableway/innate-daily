"use client";

import { MessageSquare, UsersRound } from "lucide-react";
import type { AgentProfile } from "@mira/core";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { agentKindLabel, agentTone } from "@/modules/workspace/lib/agent-view";
import { cn } from "@/lib/utils";

export function AgentDirectory({ agents, onContact, compact = false }: { agents: AgentProfile[]; onContact: (agentId: string) => void; compact?: boolean }) {
  return (
    <div className={cn("grid gap-4", compact ? "grid-cols-1" : "md:grid-cols-2 xl:grid-cols-3")}>
      {agents.map((agent) => (
        <Card key={agent.id} className={cn("flex flex-col", compact ? "p-4" : "p-5")} data-agent-id={agent.id} data-agent-kind={agent.kind}>
          <div className="flex items-start gap-3"><AgentAvatar tone={agentTone(agent.id)} className="size-11" /><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">{agent.name}</h3><Badge variant={agent.kind === "team" ? "default" : "secondary"}>{agentKindLabel(agent)}</Badge></div><p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className="size-1.5 rounded-pill bg-success" />{agent.presetId}</p></div></div>
          <p className="mt-4 min-h-10 text-[12px] leading-5 text-muted-foreground">{agent.description}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{agent.skills.map((skill) => <Badge key={skill} variant="secondary">{skill}</Badge>)}</div>
          <div className="mt-4 rounded-control bg-sidebar px-3 py-2 text-[10px] leading-5 text-muted-foreground"><span className="block">默认模型：{agent.modelPolicy.defaultModel}</span><span className="block truncate">可用：{agent.modelPolicy.allowedModels.join(" · ")}</span></div>
          {agent.members && <div className="mt-3 flex items-start gap-2 text-[10px] leading-5 text-muted-foreground"><UsersRound className="mt-0.5 size-3.5 shrink-0" /><span>{agent.members.map((member) => `${agents.find((item) => item.id === member.agentId)?.name ?? member.agentId}（${member.role}）`).join("、")}</span></div>}
          <Button variant="outline" size="sm" className="mt-5 w-full" onClick={() => onContact(agent.id)}><MessageSquare className="size-3.5" />发起协作</Button>
        </Card>
      ))}
    </div>
  );
}
