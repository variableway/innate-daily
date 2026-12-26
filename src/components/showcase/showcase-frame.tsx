import { useLayoutEffect, useRef, useState } from "react"
import { Skeleton, cn } from "@ui"
import type { ShowcaseFrameItem } from "../../lib/showcase/types"
import { useFrameSrcDoc } from "../../lib/showcase/use-frame-doc"
import { useInView } from "../../lib/showcase/use-in-view"

interface ShowcaseFrameProps {
  frame: ShowcaseFrameItem
  className?: string
}

/**
 * 分格里的一格预览：把这一帧的文档（画布 clean 模式或独立快照）塞进 iframe，
 * 按容器宽度等比缩放（原型固定 1440px 宽）。进入视口后才加载对应来源的 HTML。
 */
export function ShowcaseFrame({ frame, className }: ShowcaseFrameProps) {
  const hostRef = useRef<HTMLSpanElement>(null)
  const inView = useInView(hostRef)
  const srcDoc = useFrameSrcDoc(frame, inView)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = hostRef.current
    if (!el || typeof ResizeObserver === "undefined") return
    const update = () => {
      const width = el.clientWidth
      if (width > 0) setScale(width / frame.w)
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [frame.w])

  return (
    <span
      ref={hostRef}
      className={cn("relative block w-full overflow-hidden bg-white", className)}
      style={{ height: Math.round(frame.h * scale) }}
      data-frame={frame.id}
    >
      {srcDoc ? (
        <iframe
          title={`${frame.no} ${frame.name}`}
          srcDoc={srcDoc}
          width={frame.w}
          height={frame.h}
          loading="lazy"
          className="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-white"
          style={{ transform: `scale(${scale})` }}
        />
      ) : (
        <Skeleton className="absolute inset-0 rounded-none" />
      )}
    </span>
  )
}
