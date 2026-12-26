import { useEffect, useState } from "react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Skeleton,
} from "@ui"
import { loadCanvasHtml } from "../../lib/showcase/canvas-source"

interface CanvasSheetProps {
  /** 打开哪个画布文件（src/data/showcase/canvas/<canvasKey>.html）；null = 关闭。 */
  canvasKey: string | null
  roundTitle: string
  /** 这一套画布的操作提示。 */
  note: string
  onClose: () => void
}

/**
 * 画布入口：右侧 Sheet 里内嵌这一套的画布
 * （Daily 与 Mira 新分格是可编辑画布：单击选中并拖动、双击改字、缩放平移、导出 JSON；
 * Mira 候选是画廊：点开任意方向放大查看）。
 */
export function CanvasSheet({
  canvasKey,
  roundTitle,
  note,
  onClose,
}: CanvasSheetProps) {
  const [html, setHtml] = useState<string | null>(null)

  useEffect(() => {
    if (!canvasKey) return
    let alive = true
    setHtml(null)
    loadCanvasHtml(canvasKey)
      .then((source) => {
        if (alive) setHtml(source)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [canvasKey])

  return (
    <Sheet
      open={canvasKey !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <SheetContent
        side="right"
        className="gap-0 p-0 data-[side=right]:w-[min(96vw,1680px)] data-[side=right]:sm:max-w-none"
      >
        <SheetHeader className="border-border flex-row items-center gap-2 border-b px-4 py-2.5">
          <SheetTitle className="text-sm">{roundTitle} · 画布</SheetTitle>
          {note ? (
            <span className="text-muted-foreground hidden text-xs md:inline">
              {note}
            </span>
          ) : null}
        </SheetHeader>
        <div className="bg-background min-h-0 flex-1">
          {html ? (
            <iframe
              title={`${roundTitle} 画布`}
              srcDoc={html}
              className="size-full border-0"
            />
          ) : (
            <Skeleton className="size-full rounded-none" />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
