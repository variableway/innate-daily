"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { BrowserAnnotation } from "@mira/core";
import { TooltipProvider } from "@/components/ui/tooltip";
import { initialWorks } from "@/lib/data";
import { ActivityPage } from "@/modules/activity/pages/activity-page";
import { AutomationsPage } from "@/modules/automations/pages/automations-page";
import { BROWSER_REVIEW_WORK_ID } from "@/modules/browser/lib/annotations";
import { BrowserPage } from "@/modules/browser/pages/browser-page";
import { FilesPage } from "@/modules/files/pages/files-page";
import { MembersPage } from "@/modules/members/pages/members-page";
import { ConversationSidebar } from "@/modules/messages/components/conversation-sidebar";
import { directWorkId } from "@/modules/messages/lib/conversations";
import { MessagesPage } from "@/modules/messages/pages/messages-page";
import { TasksPage } from "@/modules/tasks/pages/tasks-page";
import { ToolPanel } from "@/modules/tools/components/tool-panel";
import { FocusedWorkPage } from "@/modules/work/pages/focused-work-page";
import { StandaloneRuntimeProvider, useStandaloneRuntime } from "@/runtime/adapters/standalone/runtime-provider";
import { cn } from "@/lib/utils";
import { NavigationDock, ToolDock } from "../components/navigation-dock";
import { errorMessage, type NotificationTone, type Notify } from "../lib/notifications";
import type { FocusedWorkLocation, ToolView, WorkspaceView } from "../lib/types";

const workspaceViews: WorkspaceView[] = ["messages", "browser", "automations", "tasks", "work", "files", "members", "activity"];
const toolViews: ToolView[] = ["agents", "flows", "explore", "apps", "benefits", "notifications", "settings", "help", "artifact"];

interface ToastState {
  id: number;
  message: string;
  tone: NotificationTone;
}

export function WorkspaceShell() {
  return <StandaloneRuntimeProvider><WorkspaceShellContent /></StandaloneRuntimeProvider>;
}

function WorkspaceShellContent() {
  const { agents, works, sessions, openWork, forwardAnnotation, getMessages } = useStandaloneRuntime();
  const [activeView, setActiveView] = useState<WorkspaceView>("messages");
  const [selectedAgent, setSelectedAgent] = useState("mira");
  const [sessionKey, setSessionKey] = useState(0);
  const [focusedWork, setFocusedWork] = useState<FocusedWorkLocation>({ workId: "work-research", agentId: "research" });
  const [activeTool, setActiveTool] = useState<ToolView | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [hasUnread, setHasUnread] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);
  const notify = useCallback<Notify>((message, tone = "success") => setToast({ id: Date.now(), message, tone }), []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get("view") as WorkspaceView;
    const tool = params.get("tool") as ToolView;
    const workId = params.get("work");
    const agentId = params.get("agent");
    if (workId) setFocusedWork({ workId, agentId: agentId ?? initialWorks.find((work) => work.id === workId)?.ownerAgentId ?? "mira" });
    if (workspaceViews.includes(view)) setActiveView(view);
    if (toolViews.includes(tool)) setActiveTool(tool);
    const storedTheme = window.localStorage.getItem("mira-theme");
    if (storedTheme === "dark" || storedTheme === "light") setTheme(storedTheme);
  }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", theme === "dark"); document.documentElement.style.colorScheme = theme; window.localStorage.setItem("mira-theme", theme); }, [theme]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 3200); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setActiveView("messages"); setSidebarCollapsed(false); requestAnimationFrame(() => document.getElementById("conversation-search")?.focus()); }
      if (event.key === "Escape") setActiveTool(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const syncUrl = useCallback((view: WorkspaceView, tool: ToolView | null, work?: FocusedWorkLocation) => {
    const params = new URLSearchParams();
    if (view !== "messages") params.set("view", view);
    if (tool) params.set("tool", tool);
    if (view === "work" && work) { params.set("work", work.workId); params.set("agent", work.agentId); }
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, []);
  const navigate = (view: WorkspaceView) => { setActiveView(view); setActiveTool(null); syncUrl(view, null, focusedWork); };
  const toggleTool = (tool: ToolView) => { const next = activeTool === tool ? null : tool; setActiveTool(next); if (next === "notifications") setHasUnread(false); syncUrl(activeView, next, focusedWork); };
  const openTool = (tool: ToolView) => { setActiveTool(tool); syncUrl(activeView, tool, focusedWork); };
  const contact = (agentId: string) => { setSelectedAgent(agentId); setActiveView("messages"); setActiveTool(null); setSidebarCollapsed(false); syncUrl("messages", null); };
  const openFocusedWork = async (workId: string, agentId: string) => {
    try {
      const session = await openWork(workId, agentId);
      const location = { workId, agentId };
      setFocusedWork(location); setActiveView("work"); setActiveTool(null); syncUrl("work", null, location);
      notify(`已恢复 ${agents.find((agent) => agent.id === agentId)?.name ?? agentId} 的 ${session.runtimeSessionId}`);
    } catch (error) {
      notify(errorMessage(error, "WorkSession 打开失败"), "error");
    }
  };
  const sendBrowserAnnotation = async (annotation: BrowserAnnotation, targetAgentId: string) => {
    const workId = annotation.workId ?? BROWSER_REVIEW_WORK_ID;
    await forwardAnnotation({ annotation: { ...annotation, workId }, targetAgentId, workId });
    const location = { workId, agentId: targetAgentId };
    setFocusedWork(location); setActiveView("work"); setActiveTool(null); syncUrl("work", null, location);
    notify(`标注已发送给 ${agents.find((agent) => agent.id === targetAgentId)?.name ?? targetAgentId}，${workId} 会话已恢复`);
  };
  const previews = useMemo(() => Object.fromEntries(agents.map((agent) => {
    const session = Object.values(sessions).find((item) => item.workId === directWorkId(agent.id, sessionKey) && item.agentId === agent.id);
    const messages = session ? getMessages(session.runtimeSessionId) : [];
    return [agent.id, messages.at(-1)?.text ?? agent.description];
  })), [agents, getMessages, sessionKey, sessions]);

  return (
    <TooltipProvider><main className="flex h-dvh w-full gap-2 overflow-hidden bg-canvas p-2 text-foreground sm:gap-[var(--dock-gap)] sm:p-[var(--dock-padding)]">
      <NavigationDock active={activeView} onChange={navigate} onOpenBenefits={() => openTool("benefits")} />
      {activeView === "messages" && !sidebarCollapsed && <ConversationSidebar agents={agents} previews={previews} selectedId={selectedAgent} onSelect={setSelectedAgent} onNewChat={() => { setSelectedAgent("mira"); setSessionKey((value) => value + 1); setActiveView("messages"); notify("新的会话已准备好"); }} onCollapse={() => setSidebarCollapsed(true)} onNotify={notify} />}
      {activeView === "messages" && <MessagesPage agentId={selectedAgent} sessionKey={sessionKey} sidebarCollapsed={sidebarCollapsed} onExpandSidebar={() => setSidebarCollapsed(false)} onAgentChange={contact} onNavigate={navigate} onOpenTool={openTool} onNotify={notify} />}
      {activeView === "browser" && <BrowserPage onForward={sendBrowserAnnotation} onNotify={notify} theme={theme} />}
      {activeView === "tasks" && <TasksPage works={works} onOpenWork={openFocusedWork} onNotify={notify} />}
      {activeView === "work" && <FocusedWorkPage location={focusedWork} onBack={() => navigate("tasks")} onChangeAgent={openFocusedWork} onNotify={notify} />}
      {activeView === "files" && <FilesPage onOpenArtifact={() => openTool("artifact")} onNotify={notify} />}
      {activeView === "automations" && <AutomationsPage onNotify={notify} />}
      {activeView === "members" && <MembersPage onContact={contact} />}
      {activeView === "activity" && <ActivityPage onOpenWork={openFocusedWork} />}
      {activeTool && <ToolPanel tool={activeTool} onClose={() => { setActiveTool(null); syncUrl(activeView, null, focusedWork); }} onNotify={notify} onContact={contact} theme={theme} setTheme={setTheme} hasUnread={hasUnread} setHasUnread={setHasUnread} />}
      <ToolDock activeTool={activeTool} onToggle={toggleTool} hasUnread={hasUnread} />
      {toast && <div key={toast.id} role={toast.tone === "error" ? "alert" : "status"} className={cn("fixed bottom-4 left-1/2 z-[70] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-start gap-2 rounded-popover border bg-popover px-4 py-3 text-xs text-popover-foreground shadow-panel animate-in fade-in-0 slide-in-from-bottom-2 sm:bottom-6", toast.tone === "error" && "border-destructive bg-destructive-soft text-destructive")}>
        {toast.tone === "error" ? <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" /> : <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />}<span className="min-w-0 break-words">{toast.message}</span>
      </div>}
    </main></TooltipProvider>
  );
}
