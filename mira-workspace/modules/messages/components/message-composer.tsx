"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Globe2, Image as ImageIcon, Plus, Smile, X } from "lucide-react";
import type { AgentProfile, BrowserAnnotation } from "@mira/core";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage, type Notify } from "@/modules/workspace/lib/notifications";

export function MessageComposer({ target, sessionId, draft, onDraftChange, onSend, onNotify, placeholder, annotation, onClearAnnotation }: {
  target: AgentProfile;
  sessionId: string;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (text: string, model: string) => Promise<void>;
  onNotify: Notify;
  placeholder: string;
  annotation?: BrowserAnnotation | null;
  onClearAnnotation?: () => void;
}) {
  const [model, setModel] = useState(target.modelPolicy.defaultModel);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setModel(target.modelPolicy.defaultModel);
  }, [sessionId, target.id, target.modelPolicy.defaultModel]);

  const submit = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      await onSend(text, model);
      onDraftChange("");
    } catch (error) {
      onNotify(errorMessage(error, "消息发送失败，请重试"), "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="mx-auto w-full max-w-4xl rounded-panel border bg-card shadow-composer transition-colors focus-within:border-border-strong" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
      {annotation && (
        <div className="m-3 mb-0 flex items-start gap-2.5 rounded-card border bg-primary-softer p-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary"><Globe2 className="size-3.5" /></span>
          <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="truncate text-[10px] font-medium">网页标注 · {annotation.pageTitle}</span><Badge variant="secondary">{annotation.tagName}</Badge></div><p className="mt-1 truncate text-[10px] text-muted-foreground">{annotation.snippet}</p><p className="mt-1.5 text-[11px] leading-4 text-secondary-foreground">{annotation.comment}</p></div>
          {onClearAnnotation && <Button type="button" variant="ghost" size="icon-sm" className="size-6" onClick={onClearAnnotation} aria-label="移除网页标注"><X className="size-3.5" /></Button>}
        </div>
      )}
      <Textarea
        id="message-composer"
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void submit(); } }}
        placeholder={placeholder}
        className="min-h-[58px] max-h-36 px-4 pb-1 pt-4 text-[13px]"
        rows={2}
      />
      <div className="flex flex-wrap items-center gap-1 px-2 pb-2 sm:px-3 sm:pb-3">
        <div className="hidden items-center sm:flex"><Button type="button" variant="ghost" size="icon-sm" aria-label="添加表情" onClick={() => onDraftChange(`${draft}😊`)}><Smile /></Button><Button type="button" variant="ghost" size="icon-sm" aria-label="添加图片" onClick={() => onNotify("可以粘贴图片，或点击加号选择文件")}><ImageIcon /></Button><Button type="button" variant="ghost" size="icon-sm" aria-label="添加附件" onClick={() => onNotify("附件选择器已准备好")}><Plus /></Button></div>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <span className="hidden text-[10px] text-muted-foreground lg:inline">发送给 {target.name}</span>
          <label htmlFor="composer-model" className="sr-only">模型</label>
          <select id="composer-model" aria-label="模型" value={model} onChange={(event) => setModel(event.target.value)} className="h-8 min-w-0 max-w-36 rounded-control border bg-card px-2 text-[10px] text-muted-foreground outline-none focus:ring-3 focus:ring-ring">
            {target.modelPolicy.allowedModels.map((allowedModel) => <option key={allowedModel} value={allowedModel}>{allowedModel}</option>)}
          </select>
          <Button type="submit" size="icon" className="size-8 rounded-pill" disabled={!draft.trim() || sending} aria-label="发送消息"><ArrowUp className="size-4" strokeWidth={2.2} /></Button>
        </div>
      </div>
    </form>
  );
}
