import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function ModuleHeader({ title, description, icon: Icon, action }: { title: string; description: string; icon: LucideIcon; action?: ReactNode }) {
  return (
    <header className="flex h-[68px] shrink-0 items-center gap-3 border-b bg-card px-7">
      <span className="flex size-9 items-center justify-center rounded-card bg-primary-soft text-primary"><Icon className="size-[18px]" strokeWidth={1.8} /></span>
      <div className="min-w-0 flex-1"><h2 className="text-[15px] font-semibold">{title}</h2><p className="mt-1 truncate text-[11px] text-muted-foreground">{description}</p></div>
      {action}
    </header>
  );
}
