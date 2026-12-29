import { describe, expect, it } from "vitest"
import { writingFiles } from "#writing-files"

/**
 * 隐私边界：private/ 是私密笔记目录，绝不能进构建产物。
 *
 * 仓库是公开的，且 .github/workflows/deploy-pages.yml 在每次推送 main 时
 * 构建并部署到 GitHub Pages——一旦某个 glob 放宽到 docs/ 之外，私密内容
 * 就会随 bundle 一起发布。这条断言就是那道闸门。
 */
describe("private boundary", () => {
  it("never bundles anything outside docs/", () => {
    const paths = Object.keys(writingFiles)
    expect(paths.length).toBeGreaterThan(0)
    expect(paths.every((path) => path.includes("/docs/"))).toBe(true)
    expect(paths.some((path) => path.includes("/private/"))).toBe(false)
  })
})
