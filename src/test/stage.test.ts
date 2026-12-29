import { describe, expect, it } from "vitest"
import { defaultStageForFolder, parseWritingFile } from "../lib/content/parse-post"
import { filterWritingPosts } from "../lib/writing/filter-posts"

describe("stage derivation", () => {
  it("defaults ideas to inbox and every other zone to output", () => {
    expect(defaultStageForFolder("ideas")).toBe("inbox")
    expect(defaultStageForFolder("ideas/nested")).toBe("inbox")
    expect(defaultStageForFolder("research")).toBe("output")
    expect(defaultStageForFolder("daily")).toBe("output")
    expect(defaultStageForFolder("")).toBe("output")
  })

  it("derives the stage from the zone when frontmatter omits it", () => {
    const idea = parseWritingFile("/repo/docs/ideas/half-baked.md", "---\ntitle: X\n---\n")
    expect(idea.stage).toBe("inbox")

    const report = parseWritingFile("/repo/docs/research/report.md", "---\ntitle: X\n---\n")
    expect(report.stage).toBe("output")
  })

  it("lets frontmatter override the derived stage without moving the file", () => {
    // 进 output 只翻 stage，不迁文件：ideas 区保留「曾经想过的所有事」。
    const shipped = parseWritingFile(
      "/repo/docs/ideas/shipped.md",
      "---\ntitle: X\nstage: output\n---\n"
    )
    expect(shipped.stage).toBe("output")
    expect(shipped.folder).toBe("ideas")
    expect(shipped.category).toBe("ideas")
  })

  it("ignores unknown stage values and falls back to the zone", () => {
    const bogus = parseWritingFile(
      "/repo/docs/ideas/weird.md",
      "---\ntitle: X\nstage: someday\n---\n"
    )
    expect(bogus.stage).toBe("inbox")
  })
})

describe("filterWritingPosts by stage", () => {
  const posts = [
    { slug: "a", title: "A", category: "ideas", tags: [], stage: "inbox" },
    { slug: "b", title: "B", category: "ideas", tags: [], stage: "action" },
    { slug: "c", title: "C", category: "ideas", tags: [], stage: "output" },
  ]

  it("keeps only the requested stage", () => {
    expect(filterWritingPosts(posts, { stage: "inbox" }).map((p) => p.slug)).toEqual(["a"])
    expect(filterWritingPosts(posts, { stage: "output" }).map((p) => p.slug)).toEqual(["c"])
    expect(filterWritingPosts(posts, {}).map((p) => p.slug)).toEqual(["a", "b", "c"])
  })

  it("combines stage with other filters", () => {
    expect(
      filterWritingPosts(posts, { stage: "action", category: "ideas" }).map((p) => p.slug)
    ).toEqual(["b"])
    expect(
      filterWritingPosts(posts, { stage: "action", category: "research" })
    ).toEqual([])
  })
})
