"use client";

import { useEffect, useRef } from "react";
import type { AgentProfile, ChatMessage } from "@mira/core";
import { Globe2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AgentAvatar } from "@/modules/workspace/components/agent-avatar";
import { agentTone } from "@/modules/workspace/lib/agent-view";
import { cn } from "@/lib/utils";

export function MessageThread({ messages, agents }: { messages: ChatMessage[]; agents: AgentProfile[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const nearBottomRef = useRef(true);
  const previousCountRef = useRef(0);

  useEffect(() => {
    const viewport = rootRef.current?.closest("[data-radix-scroll-area-viewport]");
    if (!viewport) return;
    const handleScroll = () => {
      const remaining = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
      nearBottomRef.current = remaining <= 180;
    };
    viewport.addEventListener("scroll", handleScroll, { passive: true });
    return () => viewport.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const isInitialHistory = previousCountRef.current === 0;
    previousCountRef.current = messages.length;
    if (messages.length > 0 && (isInitialHistory || nearBottomRef.current)) {
      const frame = requestAnimationFrame(() => endRef.current?.scrollIntoView({ block: "end", behavior: "auto" }));
      return () => cancelAnimationFrame(frame);
    }
  }, [messages.length]);

  return (
    <div ref={rootRef} className="mt-6 space-y-6" aria-live="polite">
      {messages.map((message) => {
        const target = agents.find((agent) => agent.id === message.agentId);
        const assistant = message.role === "assistant";
        return (
          <div key={message.id} data-message-id={message.id} data-message-role={message.role} className={cn("flex items-start gap-3", !assistant && "flex-row-reverse")}>
            {assistant ? <AgentAvatar tone={agentTone(message.agentId ?? "mira")} className="size-8" /> : <div className="flex size-8 shrink-0 items-center justify-center rounded-control bg-secondary text-[11px] font-semibold text-subtle-foreground">P</div>}
            <div className={cn("min-w-0 max-w-[82%]", !assistant && "text-right")}>
              <div className={cn("mb-1.5 flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground", !assistant && "justify-end")}>
                <span>{assistant ? target?.name ?? "Agent" : `你 → ${target?.name ?? "Agent"}`}</span>
                {message.model && <Badge variant="secondary" className="font-mono text-[8px]">{message.model}</Badge>}
                <time>{new Date(message.createdAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false })}</time>
              </div>
              <div className={cn("whitespace-pre-wrap break-words rounded-card rounded-tl-md border bg-sidebar px-4 py-3 text-left text-[13px] leading-6 text-secondary-foreground", !assistant && "rounded-tl-card rounded-tr-md border-primary bg-primary text-primary-foreground")}>{message.text}</div>
              {message.annotation && (
                <div className="mt-2 rounded-card border bg-card p-3 text-left text-card-foreground shadow-xs">
                  <div className="flex items-center gap-2"><Globe2 className="size-3.5 text-primary" /><span className="truncate text-[10px] font-medium">{message.annotation.pageTitle}</span><Badge variant="secondary" className="ml-auto font-mono text-[8px]">{message.annotation.tagName}</Badge></div>
                  <div className="mt-2 flex flex-wrap gap-2"><Badge>目标：{target?.name ?? message.agentId}</Badge>{message.annotation.workId && <Badge variant="secondary">{message.annotation.workId}</Badge>}</div>
                  <p className="mt-2 text-[11px] leading-5 text-secondary-foreground">{message.annotation.comment}</p>
                  <p className="mt-2 break-all font-mono text-[8px] text-muted-foreground">{message.annotation.selector}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
      <div ref={endRef} aria-hidden="true" />
    </div>
  );
}
