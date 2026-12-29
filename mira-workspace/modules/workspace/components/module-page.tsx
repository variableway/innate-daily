import type { ReactNode } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ModulePageFrame({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-panel border bg-canvas shadow-panel">
      {header}
      <ScrollArea className="min-h-0 flex-1"><div className="mx-auto w-full max-w-6xl px-4 py-5 page-enter sm:px-7 sm:py-7">{children}</div></ScrollArea>
    </section>
  );
}
