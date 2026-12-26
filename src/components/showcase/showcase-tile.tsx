import { Badge, cn } from "@ui"
import type { ShowcaseFrameItem } from "../../lib/showcase/types"
import { ShowcaseFrame } from "./showcase-frame"

interface ShowcaseTileProps {
  frame: ShowcaseFrameItem
  /** 宽格：占两列。 */
  wide?: boolean
  /** 预览区高度（px）；原型很长，只露出首屏部分。 */
  previewHeight: number
  onOpen: (id: string) => void
}

/** 分格里的一格：实时预览 + 编号 / 名称 / 气质 / 尺寸 + 一句设计想法。 */
export function ShowcaseTile({
  frame,
  wide = false,
  previewHeight,
  onOpen,
}: ShowcaseTileProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(frame.id)}
      data-tile={frame.id}
      className={cn(
        "gallery-card flex flex-col overflow-hidden text-left",
        wide && "sm:col-span-2"
      )}
    >
      <span
        className="border-border bg-surface relative block w-full overflow-hidden border-b"
        style={{ height: previewHeight }}
      >
        <ShowcaseFrame frame={frame} />
      </span>
      <span className="flex flex-col gap-1 p-3">
        <span className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono">
            {frame.no}
          </Badge>
          <span className="text-sm font-semibold">{frame.name}</span>
          {frame.source === "mira" ? <Badge variant="muted">Mira</Badge> : null}
        </span>
        <span className="text-muted-foreground text-[11.5px]">
          {frame.en} · {frame.w}×{frame.h}
        </span>
        <span className="text-muted-foreground text-[11.5px]">{frame.mood}</span>
        <span className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
          {frame.summary}
        </span>
      </span>
    </button>
  )
}
