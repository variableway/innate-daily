import type { ReactNode } from "react";

export function PanelSectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="mb-3 mt-6 flex items-center justify-between first:mt-0"><h3 className="text-[11px] font-medium text-muted-foreground">{children}</h3>{action}</div>;
}
