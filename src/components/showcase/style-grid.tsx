import { Button } from "@ui"
import { SHOWCASE_TILE_PATTERN } from "../../lib/showcase/data"
import type { ShowcaseGroup } from "../../lib/showcase/types"
import { ShowcaseTile } from "./showcase-tile"

interface StyleGroupProps {
  group: ShowcaseGroup
  /** 点一格：进入画布展示并选中这个原型。 */
  onOpen: (id: string) => void
}

/** 分格视图里的一类风格：标题 + bento 网格（宽窄高矮混排）。 */
export function StyleGroup({ group, onOpen }: StyleGroupProps) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-2">
        <h2 className="text-foreground text-base font-semibold">{group.title}</h2>
        <span className="text-muted-foreground text-xs tabular-nums">
          {group.frames.length} 个
        </span>
        <span className="text-muted-foreground ml-auto hidden text-xs md:inline">
          {group.note}
        </span>
      </div>
      <div className="grid grid-flow-dense grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {group.frames.map((frame, index) => {
          const pattern =
            SHOWCASE_TILE_PATTERN[index % SHOWCASE_TILE_PATTERN.length]
          return (
            <ShowcaseTile
              key={frame.id}
              frame={frame}
              wide={pattern.wide}
              previewHeight={pattern.height}
              onOpen={onOpen}
            />
          )
        })}
      </div>
    </section>
  )
}

interface CategoryFilterProps {
  groups: ShowcaseGroup[]
  /** 当前只看哪一类；"all" = 全部。 */
  filter: string
  onFilterChange: (key: string) => void
}

/** 风格分类：全部 + 9 类风格，每类带数量。 */
export function CategoryFilter({
  groups,
  filter,
  onFilterChange,
}: CategoryFilterProps) {
  const total = groups.reduce((count, group) => count + group.frames.length, 0)

  return (
    <div
      role="group"
      aria-label="风格分类"
      className="flex flex-wrap items-center gap-1.5"
    >
      <Button
        size="sm"
        variant={filter === "all" ? "secondary" : "ghost"}
        onClick={() => onFilterChange("all")}
      >
        全部
        <span className="text-muted-foreground tabular-nums">{total}</span>
      </Button>
      {groups.map((group) => (
        <Button
          key={group.key}
          size="sm"
          variant={filter === group.key ? "secondary" : "ghost"}
          onClick={() => onFilterChange(group.key)}
        >
          {group.title}
          <span className="text-muted-foreground tabular-nums">
            {group.frames.length}
          </span>
        </Button>
      ))}
    </div>
  )
}
