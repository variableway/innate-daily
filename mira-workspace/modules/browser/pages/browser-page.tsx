"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Globe2, MousePointer2 } from "lucide-react";
import type { BrowserAnnotation } from "@mira/core";
import { errorMessage, type Notify } from "@/modules/workspace/lib/notifications";
import { cn } from "@/lib/utils";
import { AnnotationEditor } from "../components/annotation-editor";
import { AnnotationSidebar } from "../components/annotation-sidebar";
import { BrowserChrome } from "../components/browser-chrome";
import { ForwardAnnotationDialog } from "../components/forward-annotation-dialog";
import { BROWSER_REVIEW_WORK_ID, DEMO_PAGE_URL, type PendingElementSelection } from "../lib/annotations";
import { ensureAnnotationStyles, getElementSelector, getElementSnippet, normalizeAddress } from "../lib/dom";
import { useAnnotationStore } from "../lib/use-annotation-store";

const KEYBOARD_CANDIDATES = "h1, h2, h3, p, button, a, input, textarea, select, img, [role='button']";

export function BrowserPage({ onForward, onNotify, theme }: { onForward: (annotation: BrowserAnnotation, targetAgentId: string) => Promise<void>; onNotify: Notify; theme: "light" | "dark" }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const browserAreaRef = useRef<HTMLDivElement>(null);
  const selectedElementRef = useRef<HTMLElement | null>(null);
  const [address, setAddress] = useState(DEMO_PAGE_URL);
  const [pageUrl, setPageUrl] = useState(DEMO_PAGE_URL);
  const [pageTitle, setPageTitle] = useState("Elio 智能宠物饮水机");
  const [history, setHistory] = useState([DEMO_PAGE_URL]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [frameVersion, setFrameVersion] = useState(0);
  const [canAnnotate, setCanAnnotate] = useState(true);
  const [annotateMode, setAnnotateMode] = useState(false);
  const [pending, setPending] = useState<PendingElementSelection | null>(null);
  const [commentsOpen, setCommentsOpen] = useState(true);
  const [activeAnnotationId, setActiveAnnotationId] = useState<string | null>(null);
  const [forwarding, setForwarding] = useState<BrowserAnnotation | null>(null);
  const { annotations, commit, update } = useAnnotationStore(onNotify);
  const pageAnnotations = useMemo(() => annotations.filter((annotation) => annotation.url === pageUrl), [annotations, pageUrl]);

  const clearPendingTarget = useCallback(() => {
    iframeRef.current?.contentDocument?.querySelectorAll(".mira-pending-target").forEach((element) => element.classList.remove("mira-pending-target"));
  }, []);
  const cancelPending = useCallback(() => {
    selectedElementRef.current?.focus({ preventScroll: true });
    clearPendingTarget();
    setPending(null);
  }, [clearPendingTarget]);
  const exitAnnotationMode = useCallback(() => {
    clearPendingTarget();
    setPending(null);
    setAnnotateMode(false);
    requestAnimationFrame(() => document.getElementById("annotate-page-button")?.focus());
  }, [clearPendingTarget]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (pending) cancelPending();
      else if (annotateMode) exitAnnotationMode();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [annotateMode, cancelPending, exitAnnotationMode, pending]);

  const openPage = (value: string) => {
    const nextUrl = normalizeAddress(value);
    if (!nextUrl.startsWith("/") && !/^https?:\/\//i.test(nextUrl)) { onNotify("仅支持 HTTP、HTTPS 或同源页面", "error"); return; }
    const nextHistory = [...history.slice(0, historyIndex + 1), nextUrl];
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setPageUrl(nextUrl);
    setAddress(nextUrl);
    setPending(null);
    setAnnotateMode(false);
  };
  const goToHistory = (index: number) => {
    if (index < 0 || index >= history.length) return;
    setHistoryIndex(index);
    setPageUrl(history[index]);
    setAddress(history[index]);
    setPending(null);
    setAnnotateMode(false);
  };
  const handleFrameLoad = () => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    let sameOrigin = false;
    try {
      const doc = iframe.contentDocument;
      if (doc?.head && doc.body) { sameOrigin = true; ensureAnnotationStyles(doc); setPageTitle(doc.querySelector("h1")?.textContent?.trim() || doc.title || address); }
    } catch { sameOrigin = false; }
    if (!sameOrigin) { setPageTitle(address.replace(/^https?:\/\//, "").split("/")[0]); setAnnotateMode(false); setPending(null); }
    setCanAnnotate(sameOrigin);
    setFrameVersion((value) => value + 1);
  };

  useEffect(() => {
    if (!canAnnotate) return;
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    doc.documentElement.classList.toggle("dark", theme === "dark");
    doc.documentElement.style.colorScheme = theme;
  }, [canAnnotate, frameVersion, theme]);

  useEffect(() => {
    if (!annotateMode || !canAnnotate) return;
    const doc = iframeRef.current?.contentDocument;
    const browserArea = browserAreaRef.current;
    if (!doc?.head || !doc.body || !browserArea) return;
    ensureAnnotationStyles(doc);
    let hovered: Element | null = null;
    const originalTabIndexes = new Map<HTMLElement, string | null>();
    let keyboardFrame = 0;
    let hydrationObserver: MutationObserver | null = null;
    let keyboardScheduled = false;
    const enableKeyboardCandidates = () => {
      doc.querySelectorAll<HTMLElement>(KEYBOARD_CANDIDATES).forEach((element) => {
        if (element.closest(".mira-annotation-pin")) return;
        originalTabIndexes.set(element, element.getAttribute("tabindex"));
        element.tabIndex = 0;
      });
      doc.documentElement.dataset.miraAnnotationReady = "true";
    };
    const scheduleKeyboardCandidates = () => {
      if (keyboardScheduled) return;
      keyboardScheduled = true;
      keyboardFrame = doc.defaultView?.requestAnimationFrame(() => {
        keyboardFrame = doc.defaultView?.requestAnimationFrame(enableKeyboardCandidates) ?? 0;
      }) ?? 0;
    };
    // The demo publishes an explicit post-hydration signal; other same-origin pages use frame timing.
    if (pageUrl === DEMO_PAGE_URL && doc.documentElement.dataset.miraHydrated !== "true") {
      hydrationObserver = new MutationObserver(() => {
        if (doc.documentElement.dataset.miraHydrated !== "true") return;
        hydrationObserver?.disconnect();
        scheduleKeyboardCandidates();
      });
      hydrationObserver.observe(doc.documentElement, { attributes: true, attributeFilter: ["data-mira-hydrated"] });
    } else {
      scheduleKeyboardCandidates();
    }
    const clearHover = () => { hovered?.classList.remove("mira-hover-target"); hovered = null; };
    const previewTarget = (target: Element | null) => {
      if (!target?.closest || target.closest(".mira-annotation-pin")) return;
      clearHover();
      hovered = target;
      target.classList.add("mira-hover-target");
    };
    const selectTarget = (target: Element, point?: { x: number; y: number }) => {
      clearHover();
      doc.querySelectorAll(".mira-pending-target").forEach((element) => element.classList.remove("mira-pending-target"));
      target.classList.add("mira-pending-target");
      selectedElementRef.current = target as HTMLElement;
      const rect = target.getBoundingClientRect();
      setPending({
        selector: getElementSelector(target),
        tagName: target.tagName.toLowerCase(),
        snippet: getElementSnippet(target),
        left: Math.max(12, Math.min((point?.x ?? rect.left + 12) + 12, browserArea.clientWidth - 360)),
        top: Math.max(12, Math.min((point?.y ?? rect.bottom + 8) + 8, browserArea.clientHeight - 290)),
      });
    };
    const handleMouseOver = (event: MouseEvent) => previewTarget(event.target as Element | null);
    const handleFocus = (event: FocusEvent) => previewTarget(event.target as Element | null);
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest || target.closest(".mira-annotation-pin")) return;
      event.preventDefault();
      event.stopPropagation();
      selectTarget(target, { x: event.clientX, y: event.clientY });
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); exitAnnotationMode(); return; }
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target as HTMLElement | null;
      if (!target?.matches(KEYBOARD_CANDIDATES) || target.closest(".mira-annotation-pin")) return;
      event.preventDefault();
      event.stopPropagation();
      selectTarget(target);
    };
    doc.addEventListener("mouseover", handleMouseOver, true);
    doc.addEventListener("focusin", handleFocus, true);
    doc.addEventListener("mouseleave", clearHover, true);
    doc.addEventListener("click", handleClick, true);
    doc.addEventListener("keydown", handleKeyDown, true);
    return () => {
      hydrationObserver?.disconnect();
      if (keyboardFrame) doc.defaultView?.cancelAnimationFrame(keyboardFrame);
      clearHover();
      delete doc.documentElement.dataset.miraAnnotationReady;
      originalTabIndexes.forEach((tabIndex, element) => {
        if (tabIndex === null) element.removeAttribute("tabindex");
        else element.setAttribute("tabindex", tabIndex);
      });
      doc.removeEventListener("mouseover", handleMouseOver, true);
      doc.removeEventListener("focusin", handleFocus, true);
      doc.removeEventListener("mouseleave", clearHover, true);
      doc.removeEventListener("click", handleClick, true);
      doc.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [annotateMode, canAnnotate, exitAnnotationMode, frameVersion, pageUrl]);

  useEffect(() => {
    if (!canAnnotate) return;
    const doc = iframeRef.current?.contentDocument;
    if (!doc?.head || !doc.body) return;
    ensureAnnotationStyles(doc);
    doc.querySelectorAll(".mira-annotation-pin").forEach((pin) => pin.remove());
    doc.querySelectorAll(".mira-saved-target").forEach((element) => element.classList.remove("mira-saved-target"));
    pageAnnotations.forEach((annotation) => {
      let target: Element | null = null;
      try { target = doc.querySelector(annotation.selector); } catch { target = null; }
      if (!target) return;
      target.classList.add("mira-saved-target");
      const rect = target.getBoundingClientRect();
      const pin = doc.createElement("button");
      const number = annotations.findIndex((item) => item.id === annotation.id) + 1;
      pin.className = "mira-annotation-pin";
      pin.dataset.resolved = String(annotation.resolved);
      pin.textContent = String(number);
      pin.title = annotation.comment;
      pin.setAttribute("aria-label", `查看标注 ${number}：${annotation.comment}`);
      pin.style.left = `${rect.left + doc.defaultView!.scrollX}px`;
      pin.style.top = `${rect.top + doc.defaultView!.scrollY}px`;
      pin.addEventListener("click", (event) => { event.preventDefault(); event.stopPropagation(); setActiveAnnotationId(annotation.id); setCommentsOpen(true); });
      doc.body.appendChild(pin);
    });
  }, [annotations, canAnnotate, frameVersion, pageAnnotations, pageUrl]);

  const forward = async (annotation: BrowserAnnotation, targetAgentId: string) => {
    try {
      await onForward(annotation, targetAgentId);
    } catch (error) {
      onNotify(errorMessage(error, "标注发送失败"), "error");
      throw error;
    }
  };
  const savePending = async (comment: string, send: boolean, targetAgentId: string) => {
    if (!pending) return;
    const annotation: BrowserAnnotation = {
      id: crypto.randomUUID(), url: pageUrl, pageTitle, selector: pending.selector, tagName: pending.tagName, snippet: pending.snippet,
      comment: comment.trim() || "请帮我看看这个页面元素。", createdAt: new Date().toISOString(), resolved: false, workId: BROWSER_REVIEW_WORK_ID,
    };
    commit([...annotations, annotation]);
    if (send) {
      try { await forward(annotation, targetAgentId); }
      catch (error) { commit(annotations); throw error; }
    }
    setActiveAnnotationId(annotation.id);
    setCommentsOpen(true);
    setPending(null);
    setAnnotateMode(false);
    if (!send) { onNotify("标注和评论已保存到记录"); requestAnimationFrame(() => document.getElementById("annotate-page-button")?.focus()); }
  };
  const locateAnnotation = (annotation: BrowserAnnotation) => {
    if (annotation.url !== pageUrl) openPage(annotation.url);
    setActiveAnnotationId(annotation.id);
    window.setTimeout(() => {
      try {
        const doc = iframeRef.current?.contentDocument;
        const target = doc?.querySelector(annotation.selector);
        if (!doc || !target) return;
        const reducedMotion = doc.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
        target.classList.add("mira-locate-target");
        doc.defaultView?.setTimeout(() => target.classList.remove("mira-locate-target"), reducedMotion ? 0 : 1500);
      } catch { onNotify("当前页面无法定位这个元素", "error"); }
    }, annotation.url !== pageUrl ? 700 : 0);
  };
  const exportAnnotations = (visible: BrowserAnnotation[]) => {
    const blob = new Blob([JSON.stringify(visible, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mira-annotations-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    onNotify(`已导出 ${visible.length} 条标注记录`);
  };

  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-panel border bg-canvas shadow-panel">
      <BrowserChrome address={address} onAddressChange={setAddress} onOpenPage={openPage} onBack={() => goToHistory(historyIndex - 1)} onForward={() => goToHistory(historyIndex + 1)} canBack={historyIndex > 0} canForward={historyIndex < history.length - 1} onReload={() => setReloadKey((value) => value + 1)} onOpenExternal={() => window.open(pageUrl, "_blank", "noopener,noreferrer")} canAnnotate={canAnnotate} annotateMode={annotateMode} onToggleAnnotate={() => annotateMode ? exitAnnotationMode() : setAnnotateMode(true)} annotationCount={pageAnnotations.length} commentsOpen={commentsOpen} onToggleComments={() => setCommentsOpen((value) => !value)} />
      <div className="relative flex min-h-0 flex-1"><div className="flex min-w-0 flex-1 flex-col">
        {!canAnnotate && <div className="flex items-center gap-2 border-b bg-warning-soft px-4 py-2 text-[10px] text-warning"><Globe2 className="size-3.5" />跨域页面目前仅支持浏览；DOM 标注需要同源内容、浏览器扩展或代理服务。</div>}
        <div ref={browserAreaRef} className="relative min-h-0 flex-1 overflow-hidden bg-card">
          <iframe key={`${pageUrl}-${reloadKey}`} ref={iframeRef} src={pageUrl} title="Mira in-browser page" className="size-full border-0" onLoad={handleFrameLoad} sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals" />
          {annotateMode && !pending && <div className="pointer-events-none absolute left-1/2 top-3 flex max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-2 rounded-pill border bg-popover px-3 py-2 text-center text-[10px] text-popover-foreground shadow-card"><MousePointer2 className="size-3.5 shrink-0 text-primary" />点击或 Tab 选择，Enter / Space 标注 · Esc 退出</div>}
          {pending && <AnnotationEditor key={`${pending.selector}-${pending.left}`} pending={pending} onCancel={cancelPending} onSave={savePending} />}
        </div>
        <div className="flex h-7 shrink-0 items-center border-t bg-card px-3 text-[9px] text-muted-foreground"><span className={cn("mr-1.5 size-1.5 rounded-pill", canAnnotate ? "bg-success" : "bg-warning")} />{canAnnotate ? "同源页面 · 可以标注" : "外部页面 · 只读浏览"}<span className="mx-2 text-border">|</span><span className="truncate">{pageTitle}</span><span className="ml-auto hidden sm:block">记录自动保存在此浏览器</span></div>
      </div>
      {commentsOpen && <AnnotationSidebar annotations={annotations} pageAnnotations={pageAnnotations} activeAnnotationId={activeAnnotationId} onLocate={locateAnnotation} onUpdate={update} onDelete={(id) => { commit(annotations.filter((item) => item.id !== id)); onNotify("标注已删除"); }} onSend={setForwarding} onExport={exportAnnotations} onClose={() => setCommentsOpen(false)} onStartAnnotation={() => setAnnotateMode(true)} canAnnotate={canAnnotate} />}</div>
      <ForwardAnnotationDialog annotation={forwarding} onClose={() => setForwarding(null)} onForward={forward} />
    </section>
  );
}
