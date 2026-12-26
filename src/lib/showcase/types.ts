/** 原型 show-case（showcase）模块的数据类型。帧元数据来自 src/data/showcase/frames.json。 */

/** 来源：Daily 原型，还是 mira-workspace 的 show-case。 */
export type ShowcaseSource = "daily" | "mira"

export interface ShowcaseFrameData {
  /** 帧 id（lp-01 / lp-p01 / lp-h01 / mira-01 / new-01 / cand-01 …）。 */
  id: string
  /** 帧编号（01 / p01 / h01 / M01 / N01 / C01）。 */
  no: string
  name: string
  en: string
  /** 一句话气质。 */
  mood: string
  /** 画板宽高（px）。 */
  w: number
  h: number
  /** 设计想法：这一版为什么长这样。 */
  summary: string
  source: ShowcaseSource
  /** 独立快照的键（src/data/showcase/frames/<doc>.html）；没有则走画布的 clean 模式。 */
  doc?: string
}

export interface ShowcaseRound {
  key: string
  title: string
  short: string
  note: string
  /** 对应 src/data/showcase/canvas/<canvas>.html；null = 这一套没有可编辑画布。 */
  canvas: string | null
  /** clean 模式用哪个参数名指定帧（frame / cand）。 */
  cleanParam: string
  /** 画布 Sheet 里的操作提示。 */
  canvasNote: string
  /** 这一套快照共用哪份 CSS（src/data/showcase/frames/<docCss>.css）。 */
  docCss?: string
  frames: ShowcaseFrameData[]
}

/** 带来源信息的帧：渲染与「打开画布」都要知道它属于哪一套。 */
export interface ShowcaseFrameItem extends ShowcaseFrameData {
  roundKey: string
  roundTitle: string
  roundShort: string
  round: ShowcaseRound
}

/** 一个风格分类。 */
export interface ShowcaseGroup {
  key: string
  title: string
  note: string
  frames: ShowcaseFrameItem[]
}
