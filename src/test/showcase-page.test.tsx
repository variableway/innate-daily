import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { ThemeProvider } from "@ui"
import { ShowcasePage } from "../pages/showcase/page"
import {
  buildCleanSrcDoc,
  loadCanvasHtml,
  loadFrameDoc,
} from "../lib/showcase/canvas-source"
import {
  SHOWCASE_FRAME_COUNT,
  SHOWCASE_ROUNDS,
  findShowcaseFrame,
  getShowcaseGroups,
} from "../lib/showcase/data"

function renderShowcase() {
  return render(
    <ThemeProvider>
      <ShowcasePage />
    </ThemeProvider>
  )
}

const current = (container: HTMLElement) =>
  container.querySelector('[aria-current="true"]')?.getAttribute("data-item")

describe("showcase data", () => {
  it("把 83 个原型分到 9 类风格（Daily 30 + 看板 8 + 主题站 5 + Mira 40）", () => {
    expect(SHOWCASE_FRAME_COUNT).toBe(83)

    const families = getShowcaseGroups()
    expect(families.map((group) => group.title)).toEqual([
      "纸面与手写",
      "报刊与大字",
      "界面与终端",
      "拼贴与气泡",
      "空间与建筑",
      "夜色",
      "dock 看板",
      "其他看板",
      "主题站",
    ])
    const frames = families.flatMap((group) => group.frames)
    expect(new Set(frames.map((frame) => frame.id)).size).toBe(83)
    expect(frames.filter((frame) => frame.source === "daily")).toHaveLength(43)
    expect(frames.filter((frame) => frame.source === "mira")).toHaveLength(40)
    // 每个帧都带着所属来源，画布入口靠它打开正确的画布。
    expect(frames.every((frame) => frame.roundKey)).toBe(true)
  })

  it("Mira 的 10 个 UI 方向走独立快照，没有可编辑画布", () => {
    const frame = findShowcaseFrame("mira-01")
    expect(frame?.doc).toBe("mira-01")
    expect(frame?.round.canvas).toBeNull()
    expect(frame?.round.docCss).toBe("mira-ui")
  })

  it("Mira 候选画廊用 cand 参数指定帧", () => {
    const round = SHOWCASE_ROUNDS.find((entry) => entry.key === "mira-cand")
    expect(round?.cleanParam).toBe("cand")
    expect(round?.canvas).toBe("mira-cand")
    expect(round?.frames).toHaveLength(20)
  })

  it("看板的 8 个方向走画布 clean 模式（frame 参数）", async () => {
    const round = SHOWCASE_ROUNDS.find((entry) => entry.key === "boards")
    expect(round?.canvas).toBe("boards")
    expect(round?.cleanParam).toBe("frame")
    expect(round?.frames.map((frame) => frame.id)).toEqual([
      "board-d01",
      "board-d02",
      "board-d03",
      "board-b04",
      "board-b05",
      "board-b06",
      "board-b07",
      "board-b08",
    ])

    const html = await loadCanvasHtml("boards")
    expect(html).toContain("const params = new URLSearchParams(location.search);")
    for (const frame of round?.frames ?? []) {
      expect(html).toContain(`id="f-${frame.id}"`)
      expect(html).toContain(`data-frame="${frame.id}"`)
    }
    expect(buildCleanSrcDoc(html, "board-b06", "frame")).toContain(
      "'clean=1&frame=board-b06'"
    )
  })

  it("主题站的 5 个方向走画布 clean 模式（frame 参数），帧 id 与画布对得上", async () => {
    const round = SHOWCASE_ROUNDS.find((entry) => entry.key === "theme")
    expect(round?.canvas).toBe("theme")
    expect(round?.cleanParam).toBe("frame")
    expect(round?.frames.map((frame) => frame.id)).toEqual([
      "th-01",
      "th-02",
      "th-03",
      "th-04",
      "th-05",
    ])
    expect(round?.frames.every((frame) => frame.source === "daily")).toBe(true)

    const html = await loadCanvasHtml("theme")
    expect(html).toContain("const params = new URLSearchParams(location.search);")
    for (const frame of round?.frames ?? []) {
      // 画布脚本里装帧时写的 id / 名称，要和 frames.json 的元数据一致
      expect(html).toMatch(new RegExp(`id:\\s*['"]${frame.id}['"]`))
      expect(html).toMatch(new RegExp(`name:\\s*['"]${frame.name}['"]`))
    }
    expect(buildCleanSrcDoc(html, "th-03", "frame")).toContain(
      "'clean=1&frame=th-03'"
    )
  })
})

describe("clean srcDoc", () => {
  const paramsLine = "const params = new URLSearchParams(location.search);"

  it("pins the canvas to a single frame", () => {
    const html = `<script>${paramsLine}</script>`
    expect(buildCleanSrcDoc(html, "lp-h03")).toContain("'clean=1&frame=lp-h03'")
  })

  it("supports a canvas-specific param name", () => {
    const html = `<script>${paramsLine}</script>`
    expect(buildCleanSrcDoc(html, "cand-01", "cand")).toContain(
      "'clean=1&cand=cand-01'"
    )
  })

  it("leaves unknown or unsafe ids untouched", () => {
    expect(buildCleanSrcDoc(paramsLine, "x'); alert(1)//")).toBe(paramsLine)
    expect(buildCleanSrcDoc(paramsLine, "lp-01", "frame'); alert(1)//")).toBe(
      paramsLine
    )
    expect(buildCleanSrcDoc("<p>no params</p>", "lp-01")).toBe("<p>no params</p>")
  })
})

describe("frame doc", () => {
  // 注意：vitest 下 ?raw 的 .css 不会返回内容，CSS 是否真的内联由浏览器实测覆盖。
  it("组装 Mira 快照：共享 CSS 槽位 + 这一帧的 body", async () => {
    const first = await loadFrameDoc("mira-01", "mira-ui")
    const second = await loadFrameDoc("mira-02", "mira-ui")

    expect(first).toContain("<!doctype html>")
    expect(first).toContain("<style>")
    expect(first).toContain("min-h-dvh")
    expect(second).not.toBe(first)
  })
})

describe("showcase page", () => {
  it("分格视图：83 格按 9 类风格分组", () => {
    const { container } = renderShowcase()

    expect(container.querySelectorAll("[data-tile]")).toHaveLength(83)
    expect(container.querySelectorAll("[data-item]")).toHaveLength(0)
    expect(
      screen.getAllByRole("heading", { level: 2 }).map((node) => node.textContent)
    ).toEqual(getShowcaseGroups().map((group) => group.title))
  })

  it("分格视图：只看一类风格再回到全部", () => {
    const { container } = renderShowcase()

    fireEvent.click(screen.getByRole("button", { name: /夜色/ }))
    expect(container.querySelectorAll("[data-tile]")).toHaveLength(7)

    fireEvent.click(screen.getByRole("button", { name: /全部/ }))
    expect(container.querySelectorAll("[data-tile]")).toHaveLength(83)
  })

  it("分格视图：看板两类各 3 格和 5 格", () => {
    const { container } = renderShowcase()

    fireEvent.click(screen.getByRole("button", { name: /dock 看板/ }))
    expect(container.querySelectorAll("[data-tile]")).toHaveLength(3)

    fireEvent.click(screen.getByRole("button", { name: /其他看板/ }))
    expect(container.querySelectorAll("[data-tile]")).toHaveLength(5)
  })

  it("分格视图：主题站一类 5 格", () => {
    const { container } = renderShowcase()

    fireEvent.click(screen.getByRole("button", { name: /主题站/ }))
    expect(container.querySelectorAll("[data-tile]")).toHaveLength(5)
    expect(
      Array.from(container.querySelectorAll("[data-tile]")).map((node) =>
        node.getAttribute("data-tile")
      )
    ).toEqual(["th-01", "th-02", "th-03", "th-04", "th-05"])
  })

  it("画布视图：侧边栏 83 个名称，← → 切换", () => {
    const { container } = renderShowcase()
    const [first, second] = getShowcaseGroups()[0].frames

    fireEvent.click(screen.getByRole("tab", { name: "画布" }))
    expect(container.querySelectorAll("[data-item]")).toHaveLength(83)
    expect(current(container)).toBe(first.id)

    fireEvent.keyDown(document, { key: "ArrowRight" })
    expect(current(container)).toBe(second.id)

    fireEvent.keyDown(document, { key: "ArrowLeft" })
    expect(current(container)).toBe(first.id)
  })

  it("分格里点一格：进入画布并选中它", () => {
    const { container } = renderShowcase()

    fireEvent.click(container.querySelector('[data-tile="lp-h03"]')!)
    expect(container.querySelectorAll("[data-item]")).toHaveLength(83)
    expect(current(container)).toBe("lp-h03")
  })

  it("分格里点一格看板：进入画布并选中它", () => {
    const { container } = renderShowcase()

    fireEvent.click(container.querySelector('[data-tile="board-b07"]')!)
    expect(container.querySelectorAll("[data-item]")).toHaveLength(83)
    expect(current(container)).toBe("board-b07")
    expect(screen.getByRole("button", { name: "编辑画布" })).toBeTruthy()
  })

  it("分格里点一格主题站：进入画布并选中它", () => {
    const { container } = renderShowcase()

    fireEvent.click(container.querySelector('[data-tile="th-02"]')!)
    expect(container.querySelectorAll("[data-item]")).toHaveLength(83)
    expect(current(container)).toBe("th-02")
    expect(screen.getByRole("button", { name: "编辑画布" })).toBeTruthy()
  })

  it("画布视图：点侧边栏名称切换", () => {
    const { container } = renderShowcase()

    fireEvent.click(screen.getByRole("tab", { name: "画布" }))
    fireEvent.click(container.querySelector('[data-item="lp-p09"]')!)
    expect(current(container)).toBe("lp-p09")
  })

  it("画布视图：Daily 原型仍然可以打开可编辑画布", () => {
    renderShowcase()

    fireEvent.click(screen.getByRole("tab", { name: "画布" }))
    expect(screen.getByRole("button", { name: "编辑画布" })).toBeTruthy()
  })

  it("画布视图：Mira 的 UI 方向只有快照，没有画布入口和外链", () => {
    const { container } = renderShowcase()

    fireEvent.click(screen.getByRole("tab", { name: "画布" }))
    fireEvent.click(container.querySelector('[data-item="mira-01"]')!)
    expect(screen.queryByRole("button", { name: "编辑画布" })).toBeNull()
    expect(screen.queryByRole("link", { name: "打开原页面" })).toBeNull()
  })
})
