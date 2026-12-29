/** 流水线阶段：inbox（想法）→ action（行动）→ output（成品）。 */
export type PostStage = "inbox" | "action" | "output"

export interface PostMeta {
  title: string
  slug: string
  date: string
  updated?: string
  author: string
  category: string
  tags: string[]
  excerpt?: string
  cover?: string
  featured?: boolean
  editorsPick?: boolean
  readingTime?: number
  status: "published" | "draft" | "archived"
  /** 可选：frontmatter 显式声明的阶段；缺省时由 parse-post 按展区推导。 */
  stage?: PostStage
}
