export interface FilterablePost {
  slug: string
  title: string
  excerpt?: string
  category: string
  tags: string[]
  vault?: string
  folder?: string
  /** 流水线阶段：inbox | action | output。 */
  stage?: string
}

export interface WritingListFilter {
  query?: string
  category?: string | null
  tag?: string | null
  folder?: string | null
  stage?: string | null
}

export function postFolderId(post: Pick<FilterablePost, "vault" | "folder">): string {
  const vault = post.vault || "content"
  return post.folder ? `${vault}/${post.folder}` : vault
}

export function filterWritingPosts<T extends FilterablePost>(
  posts: readonly T[],
  filter: WritingListFilter
): T[] {
  const query = filter.query?.trim().toLowerCase()
  return posts.filter((post) => {
    if (filter.category && post.category !== filter.category) return false
    if (filter.tag && !post.tags.includes(filter.tag)) return false
    if (filter.stage && post.stage !== filter.stage) return false
    if (filter.folder) {
      const id = postFolderId(post)
      if (id !== filter.folder && !id.startsWith(`${filter.folder}/`)) return false
    }
    if (!query) return true
    const haystack =
      `${post.title} ${post.excerpt ?? ""} ${post.tags.join(" ")} ${post.category} ${postFolderId(post)}`.toLowerCase()
    return haystack.includes(query)
  })
}

export function countByCategory(
  posts: readonly FilterablePost[]
): Array<{ id: string; count: number }> {
  const counts = new Map<string, number>()
  for (const post of posts) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, count]) => ({ id, count }))
}

/**
 * 展区 = 内容的第一层目录（「目录即展区」）。
 * - docs/ 子目录（ideas / research / tutorials …）→ `docs/<子目录>`
 * - use-cases vault（如 use-cases/own-your-daily）→ `use-cases`
 * 底部胶囊与 landing 画廊都按展区聚合，label 展示时剥掉 `docs/` 前缀。
 */
export function postZoneId(post: Pick<FilterablePost, "vault" | "folder">): string {
  const vault = post.vault || "content"
  if (vault === "use-cases") return "use-cases"
  const first = (post.folder ?? "").split("/").filter(Boolean)[0]
  return first ? `docs/${first}` : vault
}
