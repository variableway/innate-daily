import { useCallback, useEffect, useMemo, useState } from "react"
import { Badge, ThemeSelector, cn } from "@ui"
import { CanvasSheet } from "../../components/showcase/canvas-sheet"
import { CanvasStage } from "../../components/showcase/canvas-stage"
import { PrototypeList } from "../../components/showcase/prototype-list"
import { CategoryFilter, StyleGroup } from "../../components/showcase/style-grid"
import {
  SHOWCASE_FRAME_COUNT,
  findShowcaseFrame,
  findShowcaseRound,
  getShowcaseGroups,
} from "../../lib/showcase/data"

type ShowcaseView = "grid" | "canvas"

/**
 * /showcase：原型 show-case，两种展现方式。
 * - 分格：按气质把全部原型分到 9 类，bento 网格实时预览；点一格进入画布；
 * - 画布：左侧栏按种类列名称，右侧是画布展示（可缩放、拖动），← → 切换原型；
 * - 「编辑画布」打开这一套的可编辑画布；没有画布的来源（Mira 的 10 个 UI 方向）
 *   只有快照，没有可打开的原页面。
 * 与其它页面同构：页面只做组装，数据在 lib/showcase，UI 在 components/showcase。
 */
export function ShowcasePage() {
  const groups = useMemo(() => getShowcaseGroups(), [])
  const flat = useMemo(() => groups.flatMap((group) => group.frames), [groups])
  const [view, setView] = useState<ShowcaseView>("grid")
  const [filter, setFilter] = useState("all")
  const [activeId, setActiveId] = useState(flat[0]?.id ?? "")
  const [canvasRound, setCanvasRound] = useState<string | null>(null)

  const visibleGroups = useMemo(
    () => (filter === "all" ? groups : groups.filter((g) => g.key === filter)),
    [groups, filter]
  )
  const active = findShowcaseFrame(activeId) ?? flat[0] ?? null
  const editRound = canvasRound ? findShowcaseRound(canvasRound) : null

  const openInCanvas = useCallback((id: string) => {
    setActiveId(id)
    setView("canvas")
  }, [])

  const step = useCallback(
    (delta: number) => {
      setActiveId((current) => {
        const index = flat.findIndex((frame) => frame.id === current)
        if (index < 0) return current
        return flat[(index + delta + flat.length) % flat.length].id
      })
    },
    [flat]
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (view !== "canvas" || canvasRound) return
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        step(-1)
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        step(1)
      }
    }
    // 捕获阶段：页面里其它组件（如弹层）会拦掉冒泡阶段的键盘事件。
    document.addEventListener("keydown", onKey, true)
    return () => document.removeEventListener("keydown", onKey, true)
  }, [step, view, canvasRound])

  return (
    <div className="bg-background flex h-full min-h-0 flex-col overflow-hidden">
      {/* 窄屏：顶部居中的悬浮切换器会压住页头，内容整体下移一格；sm 以上恢复单行。 */}
      <header className="border-border flex min-h-12 shrink-0 items-center gap-3 border-b px-4 pt-12 sm:h-12 sm:px-6 sm:pt-0">
        <span className="text-muted-foreground hidden text-sm font-semibold sm:inline">
          原型 show-case
        </span>
        <div
          role="tablist"
          aria-label="展现方式"
          className="site-layout-capsule"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === "grid"}
            className={cn(view === "grid" && "is-on")}
            onClick={() => setView("grid")}
          >
            分格
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "canvas"}
            className={cn(view === "canvas" && "is-on")}
            onClick={() => setView("canvas")}
          >
            画布
          </button>
        </div>
        <span className="text-muted-foreground hidden text-xs md:inline">
          {groups.length} 类风格 · {SHOWCASE_FRAME_COUNT} 个原型
        </span>
        <div className="ml-auto flex items-center gap-2">
          <ThemeSelector />
        </div>
      </header>

      {view === "grid" ? (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-8 px-4 pt-6 pb-24 sm:px-6">
            <section className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
              <div className="gallery-card flex flex-col justify-center gap-2 p-5 lg:col-span-2">
                <Badge className="w-fit">
                  {groups.length} 类风格 · {SHOWCASE_FRAME_COUNT} 个原型
                </Badge>
                <h1 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
                  {SHOWCASE_FRAME_COUNT} 个不同风格的原型
                </h1>
                <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
                  每一格都是实时渲染，不是截图。点开任意一格进入画布看整页。
                </p>
              </div>
              <div className="gallery-card flex items-center justify-around p-5">
                <div className="text-center">
                  <b className="block text-3xl font-semibold tabular-nums">
                    {groups.length}
                  </b>
                  <span className="text-muted-foreground text-xs">类风格</span>
                </div>
                <div className="text-center">
                  <b className="block text-3xl font-semibold tabular-nums">
                    {SHOWCASE_FRAME_COUNT}
                  </b>
                  <span className="text-muted-foreground text-xs">个原型</span>
                </div>
                <div className="text-center">
                  <b className="block text-3xl font-semibold tabular-nums">1440</b>
                  <span className="text-muted-foreground text-xs">px 宽</span>
                </div>
              </div>
            </section>

            <CategoryFilter
              groups={groups}
              filter={filter}
              onFilterChange={setFilter}
            />

            {visibleGroups.map((group) => (
              <StyleGroup key={group.key} group={group} onOpen={openInCanvas} />
            ))}

            <p className="text-muted-foreground border-border border-t pt-4 text-xs leading-relaxed">
              这一页只做原型 show-case，不改画布；原型里的占位内容在页面上标有「示例」。
              Daily 的 30 个原型来自三个可编辑画布；看板的 8 个方向来自看板画布；
              主题站的 5 个方向来自主题站画布（同一个主题换五种首页）；
              Mira 的 40 个方向来自 mira-workspace 的 show-case（10 个 /showcase 路由快照 + 30 个第二轮画布）。
            </p>
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <aside className="border-border max-h-[36vh] w-full shrink-0 overflow-y-auto border-b md:max-h-none md:w-64 md:border-r md:border-b-0">
            <PrototypeList
              groups={groups}
              activeId={active?.id ?? ""}
              onSelect={setActiveId}
            />
          </aside>
          <section className="flex min-h-0 min-w-0 flex-1 flex-col">
            {active ? (
              <CanvasStage frame={active} onEdit={setCanvasRound} />
            ) : null}
          </section>
        </div>
      )}

      <CanvasSheet
        canvasKey={editRound?.canvas ?? null}
        roundTitle={editRound?.title ?? ""}
        note={editRound?.canvasNote ?? ""}
        onClose={() => setCanvasRound(null)}
      />
    </div>
  )
}
