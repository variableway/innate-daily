import { useEffect, useRef } from "react"
import { cn } from "@ui"
import type { ShowcaseGroup } from "../../lib/showcase/types"

interface PrototypeListProps {
  groups: ShowcaseGroup[]
  activeId: string
  onSelect: (id: string) => void
}

/** 侧边栏：按风格种类分组，列出原型名称；点名称切换右侧画布。 */
export function PrototypeList({
  groups,
  activeId,
  onSelect,
}: PrototypeListProps) {
  const activeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = activeRef.current
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ block: "nearest" })
    }
  }, [activeId])

  return (
    <nav aria-label="原型列表" className="flex flex-col gap-3 p-2">
      {groups.map((group) => (
        <div key={group.key} className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => onSelect(group.frames[0].id)}
            className="text-muted-foreground hover:text-foreground flex items-center gap-2 px-2 py-1 text-left text-[11px] font-semibold tracking-wider uppercase"
          >
            <span>{group.title}</span>
            <span className="ml-auto tabular-nums">{group.frames.length}</span>
          </button>
          {group.frames.map((frame) => {
            const active = frame.id === activeId
            return (
              <button
                key={frame.id}
                ref={active ? activeRef : undefined}
                type="button"
                data-item={frame.id}
                aria-current={active ? "true" : undefined}
                onClick={() => onSelect(frame.id)}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
                  active
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-foreground hover:bg-muted"
                )}
              >
                <span className="text-muted-foreground font-mono text-[11px]">
                  {frame.no}
                </span>
                <span className="truncate">{frame.name}</span>
              </button>
            )
          })}
        </div>
      ))}
    </nav>
  )
}
