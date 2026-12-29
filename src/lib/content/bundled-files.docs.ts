/**
 * docs 构建模式：读 docs/ 下除 use-cases 外的全部展区
 * （tutorials / research / ideas …）。
 * 目录结构本身即是分区，见 parse-post.ts 的 vault 推导。
 */
const docFiles = {
  ...import.meta.glob("../../../docs/tutorials/**/*.{md,mdx}", {
    query: "?raw",
    eager: true,
    import: "default",
  }),
  ...import.meta.glob("../../../docs/research/**/*.{md,mdx}", {
    query: "?raw",
    eager: true,
    import: "default",
  }),
  ...import.meta.glob("../../../docs/ideas/**/*.{md,mdx}", {
    query: "?raw",
    eager: true,
    import: "default",
  }),
  // 新展区：daily（已提升的每日亮点）与 playbook（coding base framework）。
  // 漏掉这两条会让 pnpm dev:docs / build:docs 静默少读两个展区。
  ...import.meta.glob("../../../docs/daily/**/*.{md,mdx}", {
    query: "?raw",
    eager: true,
    import: "default",
  }),
  ...import.meta.glob("../../../docs/playbook/**/*.{md,mdx}", {
    query: "?raw",
    eager: true,
    import: "default",
  }),
} as Record<string, string>

export const writingSource = "docs" as const

export const writingFiles: Record<string, string> = docFiles
