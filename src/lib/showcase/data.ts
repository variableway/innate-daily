import familiesJson from "../../data/showcase/families.json"
import framesJson from "../../data/showcase/frames.json"
import type {
  ShowcaseFrameItem,
  ShowcaseGroup,
  ShowcaseRound,
} from "./types"

/**
 * 原型 show-case 的数据入口。
 * - frames.json：三个 Daily 原型画布 + 看板画布 + 主题站画布 + mira-workspace 的三套 show-case，只含元数据；
 * - 画布 HTML 在 src/data/showcase/canvas/，快照在 src/data/showcase/frames/，
 *   由 canvas-source.ts 按需内联；
 * - families.json：按气质做的策展分类（和 Collections 的固定分类一样，不是从数据推导的）。
 */
export const SHOWCASE_ROUNDS = framesJson.rounds as ShowcaseRound[]

export const SHOWCASE_FAMILIES = familiesJson.families as {
  key: string
  title: string
  line: string
  ids: string[]
}[]

/**
 * bento 混排节奏：每类按这个序列决定「宽格 / 预览高度」，
 * 让网格有高矮宽窄的变化，而不是一样大的格子。
 */
export const SHOWCASE_TILE_PATTERN = [
  { wide: true, height: 300 },
  { wide: false, height: 220 },
  { wide: false, height: 260 },
  { wide: false, height: 200 },
  { wide: true, height: 240 },
  { wide: false, height: 320 },
  { wide: false, height: 200 },
  { wide: false, height: 260 },
  { wide: false, height: 220 },
  { wide: true, height: 280 },
] as const

const FRAME_BY_ID = new Map<string, ShowcaseFrameItem>()
for (const round of SHOWCASE_ROUNDS) {
  for (const frame of round.frames) {
    FRAME_BY_ID.set(frame.id, {
      ...frame,
      roundKey: round.key,
      roundTitle: round.title,
      roundShort: round.short,
      round,
    })
  }
}

export function findShowcaseFrame(id: string): ShowcaseFrameItem | null {
  return FRAME_BY_ID.get(id) ?? null
}

export function findShowcaseRound(key: string): ShowcaseRound | null {
  return SHOWCASE_ROUNDS.find((round) => round.key === key) ?? null
}

/** 按气质分组的 9 类风格。 */
export function getShowcaseGroups(): ShowcaseGroup[] {
  return SHOWCASE_FAMILIES.map((family) => ({
    key: family.key,
    title: family.title,
    note: family.line,
    frames: family.ids.map((id) => {
      const frame = FRAME_BY_ID.get(id)
      if (!frame) throw new Error(`unknown showcase frame id: ${id}`)
      return frame
    }),
  }))
}

export const SHOWCASE_FRAME_COUNT = FRAME_BY_ID.size
