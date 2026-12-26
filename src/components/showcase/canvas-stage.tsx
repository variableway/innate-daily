import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Badge, Button, Kbd } from "@ui"
import type { ShowcaseFrameItem } from "../../lib/showcase/types"
import { useFrameSrcDoc } from "../../lib/showcase/use-frame-doc"

interface CanvasStageProps {
  frame: ShowcaseFrameItem
  /** 打开这一套的可编辑画布（没有画布的来源不会调用）。 */
  onEdit: (roundKey: string) => void
}

const MIN_ZOOM = 0.1
const MAX_ZOOM = 2
const ZOOM_STEP = 1.15
const STAGE_PADDING = 48

/**
 * 右侧的画布展示：点阵底上放一块 1440px 宽的画板，
 * 默认适应宽度，可缩放、拖动平移；画板内容是这一帧的实时渲染。
 */
export function CanvasStage({ frame, onEdit }: CanvasStageProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null
  )
  const srcDoc = useFrameSrcDoc(frame)
  const [viewportWidth, setViewportWidth] = useState(0)
  const [fit, setFit] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const update = () => setViewportWidth(el.clientWidth)
    update()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const fitZoom =
    viewportWidth > 0
      ? Math.max(MIN_ZOOM, (viewportWidth - STAGE_PADDING) / frame.w)
      : 1
  const scale = fit ? fitZoom : zoom

  // 换原型或缩放变化时回到「顶部居中」。
  useEffect(() => {
    setPan({
      x: Math.max(0, (viewportWidth - frame.w * scale) / 2),
      y: 16,
    })
  }, [frame.id, frame.w, scale, viewportWidth])

  useEffect(() => {
    setFit(true)
  }, [frame.id])

  const zoomBy = (factor: number) => {
    const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale * factor))
    setFit(false)
    setZoom(next)
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="border-border flex h-11 shrink-0 items-center gap-2 border-b px-3">
        <Badge variant="outline" className="font-mono">
          {frame.no}
        </Badge>
        <b className="text-sm font-semibold">{frame.name}</b>
        {frame.source === "mira" ? <Badge variant="muted">Mira</Badge> : null}
        <span className="text-muted-foreground hidden text-xs md:inline">
          {frame.en} · {frame.w}×{frame.h} · {frame.mood}
        </span>
        <span className="flex-1" />
        <span className="text-muted-foreground hidden items-center gap-1 text-xs lg:inline-flex">
          <Kbd>←</Kbd>
          <Kbd>→</Kbd>
          切换 · 拖动平移
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="缩小"
          onClick={() => zoomBy(1 / ZOOM_STEP)}
        >
          −
        </Button>
        <span className="text-muted-foreground w-12 text-center text-xs tabular-nums">
          {Math.round(scale * 100)}%
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="放大"
          onClick={() => zoomBy(ZOOM_STEP)}
        >
          +
        </Button>
        <Button
          variant={fit ? "secondary" : "outline"}
          size="sm"
          onClick={() => setFit(true)}
        >
          适应宽度
        </Button>
        <Button
          variant={!fit && Math.abs(zoom - 1) < 0.001 ? "secondary" : "outline"}
          size="sm"
          onClick={() => {
            setFit(false)
            setZoom(1)
          }}
        >
          100%
        </Button>
        {frame.round.canvas ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(frame.roundKey)}
          >
            编辑画布
          </Button>
        ) : null}
      </div>

      <div
        ref={viewportRef}
        data-stage="canvas"
        onPointerDown={(event) => {
          dragRef.current = {
            x: event.clientX,
            y: event.clientY,
            panX: pan.x,
            panY: pan.y,
          }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          const drag = dragRef.current
          if (!drag) return
          setPan({
            x: drag.panX + (event.clientX - drag.x),
            y: drag.panY + (event.clientY - drag.y),
          })
        }}
        onPointerUp={() => {
          dragRef.current = null
        }}
        onPointerCancel={() => {
          dragRef.current = null
        }}
        className="bg-surface relative min-h-0 flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in oklab, var(--foreground) 18%, transparent) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: frame.w,
            height: frame.h,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          }}
        >
          {srcDoc ? (
            <iframe
              title={`${frame.no} ${frame.name}`}
              srcDoc={srcDoc}
              width={frame.w}
              height={frame.h}
              className="pointer-events-none block border-0 bg-white shadow-xl"
            />
          ) : (
            <div className="bg-muted size-full" />
          )}
        </div>
      </div>
    </div>
  )
}
