import { useEffect, useState } from "react"
import {
  buildCleanSrcDoc,
  loadCanvasHtml,
  loadFrameDoc,
} from "./canvas-source"
import type { ShowcaseFrameItem } from "./types"

/**
 * 取一帧的 iframe 文档：
 * - 有独立快照（doc + 共享 CSS）的帧直接组装快照；
 * - 其余走所属画布的 clean 模式（只渲染这一帧）。
 * enabled=false 时不加载（分格里的预览进入视口才加载）。
 */
export function useFrameSrcDoc(
  frame: ShowcaseFrameItem,
  enabled = true
): string | null {
  const [srcDoc, setSrcDoc] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    let alive = true
    setSrcDoc(null)
    const { round } = frame
    const pending =
      frame.doc && round.docCss
        ? loadFrameDoc(frame.doc, round.docCss)
        : round.canvas
          ? loadCanvasHtml(round.canvas).then((html) =>
              buildCleanSrcDoc(html, frame.id, round.cleanParam)
            )
          : Promise.reject(new Error(`no source for frame: ${frame.id}`))
    pending
      .then((doc) => {
        if (alive) setSrcDoc(doc)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [frame, enabled])

  return srcDoc
}
