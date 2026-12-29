"use client";

import { UsersRound } from "lucide-react";
import { ModuleHeader } from "@/modules/workspace/components/module-header";
import { ModulePageFrame } from "@/modules/workspace/components/module-page";
import { useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";
import { AgentDirectory } from "../components/agent-directory";

export function MembersPage({ onContact }: { onContact: (agentId: string) => void }) {
  const { agents } = useStandaloneRuntime();
  return (
    <ModulePageFrame header={<ModuleHeader title="成员与团队目录" description="只读查看共享 AgentProfile 的人员、团队、技能与模型策略" icon={UsersRound} />}>
      <div className="mb-5 rounded-panel border bg-primary-softer p-4 text-[12px] leading-6 text-secondary-foreground">目录由共享配置提供，不在此页面修改。消息、浏览器标注和 Focused Work 使用同一份目录；可从任意成员发起协作。</div>
      <AgentDirectory agents={agents} onContact={onContact} />
    </ModulePageFrame>
  );
}
