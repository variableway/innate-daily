/**
 * 原型画布与快照的 HTML 源。
 *
 * - 画布文件（src/data/showcase/canvas/*.html）由原型画布导出；
 * - 快照（src/data/showcase/frames/*.html + 一份共享 CSS）是 mira-workspace
 *   /showcase 路由的静态快照（去掉顶部切换器、内联字体）。
 *
 * 构建期按需内联成字符串（import.meta.glob ?raw，非 eager → 每个文件一个 chunk），
 * 运行时只在 iframe 的 srcDoc 里使用，不发网络请求。
 */
const canvasLoaders = import.meta.glob("../../data/showcase/canvas/*.html", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>

const frameLoaders = import.meta.glob("../../data/showcase/frames/*.html", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>

const cssLoaders = import.meta.glob("../../data/showcase/frames/*.css", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>

const cache = new Map<string, Promise<string>>()

function loadCached(key: string, load: () => Promise<string>): Promise<string> {
  const cached = cache.get(key)
  if (cached) return cached
  // 包一层 async：同步抛错也走 rejection，不往外抛。
  const pending = (async () => load())()
  cache.set(key, pending)
  return pending
}

/** 画布文件（可编辑画布本身，Sheet 里用）。 */
export function loadCanvasHtml(canvasKey: string): Promise<string> {
  return loadCached(`canvas:${canvasKey}`, () => {
    const loader = canvasLoaders[`../../data/showcase/canvas/${canvasKey}.html`]
    if (!loader) throw new Error(`unknown canvas: ${canvasKey}`)
    return loader()
  })
}

/** 独立快照：共享 CSS + 这一帧的 body 片段，组装成一份完整文档。 */
export function loadFrameDoc(docKey: string, cssKey: string): Promise<string> {
  return loadCached(`frame:${cssKey}/${docKey}`, async () => {
    const body = frameLoaders[`../../data/showcase/frames/${docKey}.html`]
    const css = cssLoaders[`../../data/showcase/frames/${cssKey}.css`]
    if (!body || !css) throw new Error(`unknown frame doc: ${docKey} (${cssKey})`)
    const [bodyHtml, cssText] = await Promise.all([body(), css()])
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
${cssText}
</style>
</head>
<body>
${bodyHtml}
</body>
</html>
`
  })
}

/** 画布脚本里读取 URL 参数的那一行；clean 模式靠替换它来指定帧。 */
const PARAMS_LINE = "const params = new URLSearchParams(location.search);"
const SAFE_FRAME_ID = /^[A-Za-z0-9-]+$/
const SAFE_PARAM = /^[a-z]+$/
const HEAD_END = "</head>"
const CLEAN_MARGIN = "<style>html,body{margin:0;padding:0}</style>\n"

/**
 * 生成「只渲染某一帧」的画布文档（clean 模式：没有外壳、没有标签、图层不拦截点击）。
 * param 是画布自己的参数名（Daily 与 Mira 新分格用 frame，Mira 候选画廊用 cand）。
 * 找不到参数行时原样返回（退化成完整画布外壳），不抛错。
 */
export function buildCleanSrcDoc(
  html: string,
  frameId: string,
  param = "frame"
): string {
  if (!SAFE_FRAME_ID.test(frameId) || !SAFE_PARAM.test(param)) return html
  if (!html.includes(PARAMS_LINE)) return html
  const pinned = html.replace(
    PARAMS_LINE,
    `const params = new URLSearchParams('clean=1&${param}=${frameId}');`
  )
  // clean 模式下画布外壳不带 body margin；统一归零，避免帧内容比画板高出几像素。
  return pinned.includes(HEAD_END)
    ? pinned.replace(HEAD_END, `${CLEAN_MARGIN}${HEAD_END}`)
    : pinned
}
