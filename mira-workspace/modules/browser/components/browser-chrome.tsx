"use client";

import { ArrowLeft, ArrowRight, ExternalLink, Globe2, LockKeyhole, MessageSquareText, MousePointer2, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEMO_PAGE_URL } from "../lib/annotations";

export function BrowserChrome({ address, onAddressChange, onOpenPage, onBack, onForward, canBack, canForward, onReload, onOpenExternal, canAnnotate, annotateMode, onToggleAnnotate, annotationCount, commentsOpen, onToggleComments }: {
  address: string;
  onAddressChange: (value: string) => void;
  onOpenPage: (value: string) => void;
  onBack: () => void;
  onForward: () => void;
  canBack: boolean;
  canForward: boolean;
  onReload: () => void;
  onOpenExternal: () => void;
  canAnnotate: boolean;
  annotateMode: boolean;
  onToggleAnnotate: () => void;
  annotationCount: number;
  commentsOpen: boolean;
  onToggleComments: () => void;
}) {
  return (
    <>
      <header className="flex min-h-[68px] shrink-0 flex-wrap items-center gap-2 border-b bg-card px-3 py-2 sm:gap-3 sm:px-5">
        <span className="flex size-9 items-center justify-center rounded-card bg-primary-soft text-primary"><Globe2 className="size-[18px]" /></span>
        <div className="hidden min-w-0 flex-1 sm:block"><div className="flex items-center gap-2"><h2 className="text-[15px] font-semibold">In-browser</h2><Badge variant="secondary">Beta</Badge></div><p className="mt-1 truncate text-[11px] text-muted-foreground">浏览网页、标注元素，把完整上下文交给 Agent / Team</p></div>
        <Button id="annotate-page-button" variant={annotateMode ? "default" : "outline"} size="sm" disabled={!canAnnotate} aria-pressed={annotateMode} onClick={onToggleAnnotate}><MousePointer2 className="size-4" />{annotateMode ? "退出标注" : "标注页面"}</Button>
        <Button variant="ghost" size="sm" aria-pressed={commentsOpen} onClick={onToggleComments}><MessageSquareText className="size-4" />标注记录<Badge variant="secondary">{annotationCount}</Badge></Button>
      </header>
      <div className="flex h-[52px] shrink-0 items-center gap-1 border-b bg-card px-2 sm:gap-2 sm:px-3">
        <div className="flex items-center"><Button variant="ghost" size="icon-sm" disabled={!canBack} onClick={onBack} aria-label="后退"><ArrowLeft /></Button><Button variant="ghost" size="icon-sm" disabled={!canForward} onClick={onForward} aria-label="前进"><ArrowRight /></Button><Button variant="ghost" size="icon-sm" onClick={onReload} aria-label="刷新"><RefreshCw /></Button></div>
        <form className="flex min-w-0 flex-1 items-center rounded-control border bg-sidebar px-2 focus-within:ring-3 focus-within:ring-ring sm:px-3" onSubmit={(event) => { event.preventDefault(); onOpenPage(address); }}><LockKeyhole className="mr-2 size-3.5 shrink-0 text-muted-foreground" /><input aria-label="网页地址" value={address} onChange={(event) => onAddressChange(event.target.value)} className="h-8 min-w-0 flex-1 bg-transparent text-[11px] outline-none" spellCheck={false} /><button type="button" onClick={() => onOpenPage(DEMO_PAGE_URL)} className="ml-2 hidden rounded-md px-2 py-1 text-[9px] text-muted-foreground hover:bg-surface-hover hover:text-foreground sm:block">演示页</button></form>
        <Button variant="ghost" size="icon-sm" className="hidden sm:inline-flex" aria-label="在新窗口打开" onClick={onOpenExternal}><ExternalLink /></Button>
      </div>
    </>
  );
}
