import { describe, expect, it, vi } from "vitest"
import { render } from "@testing-library/react"
import { AppSwitcher } from "../components/app-switcher"
import { CategoryMenu } from "../components/category-menu"

// 两个胶囊都读路由；这里只比对外观，给一组最小的路由桩。
vi.mock("@tanstack/react-router", () => {
  const location = { pathname: "/writing" }
  return {
    useLocation: (options?: { select?: (value: typeof location) => unknown }) =>
      options?.select ? options.select(location) : location,
    useNavigate: () => () => {},
    useSearch: () => ({}),
  }
})
vi.mock("../lib/content/use-writing-content", () => ({
  // 两个展区就够：底部菜单里是「All + 2 个展区」，选中态与未选中态都比得到。
  useWritingContent: () => ({
    posts: [
      { vault: "docs", folder: "ideas/site-rethink" },
      { vault: "docs", folder: "research/pipeline" },
    ],
  }),
}))

type Tokens = Set<string>

const tokens = (el: Element | null | undefined): Tokens =>
  new Set((el?.getAttribute("class") ?? "").split(/\s+/).filter(Boolean))

function minus(set: Tokens, ...drop: string[]): string[] {
  return [...set].filter((token) => !drop.includes(token)).sort()
}

/** 去掉各自特有的类之后，两边的类应该一模一样。 */
function expectSame(a: string[], b: string[]) {
  expect(a).toEqual(b)
}

describe("悬浮胶囊", () => {
  it("底部菜单与顶部切换器是同一种胶囊", () => {
    const { container } = render(
      <>
        <AppSwitcher />
        <CategoryMenu />
      </>
    )
    const top = container.querySelector('[role="tablist"][aria-label="切换视图"]')
    const bottom = container.querySelector('nav[aria-label="Categories"] > div')
    // 顶部多 shrink-0（要能放进页头那一行），底部多窄屏限宽；其余应完全一致。
    expectSame(
      minus(tokens(top), "shrink-0"),
      minus(tokens(bottom), "max-w-[calc(100vw-2rem)]")
    )

    const topTab = (selected: boolean) =>
      tokens(top?.querySelector(`[role="tab"][aria-selected="${selected}"]`))
    const bottomOption = (active: boolean) =>
      tokens(bottom?.querySelector(`[data-active="${active}"]`))
    // 底部选项多 shrink-0 / capitalize；阴影会被横向滚动区裁掉，
    // 所以底部选中项不带 shadow-sm。
    expectSame(
      minus(topTab(false)),
      minus(bottomOption(false), "shrink-0", "capitalize")
    )
    expectSame(
      minus(topTab(true), "shadow-sm"),
      minus(bottomOption(true), "shrink-0", "capitalize")
    )

    // 左段的「Notes / Collections」开关：外观就是顶部的一个未选中选项。
    expectSame(
      minus(topTab(false)),
      minus(
        tokens(
          bottom?.querySelector('button[aria-label="切换 Notes / Collections"]')
        )
      )
    )
  })
})
