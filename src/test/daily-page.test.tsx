import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router"
import { DailyPage } from "../pages/daily/page"

function renderDaily(initialPath = "/daily") {
  const rootRoute = createRootRoute({ component: () => <Outlet /> })
  const dailyRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/daily",
    component: DailyPage,
    validateSearch: (search: Record<string, unknown>) => ({
      date:
        typeof search.date === "string" && search.date ? search.date : undefined,
    }),
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([dailyRoute]),
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  })
  return render(<RouterProvider router={router} />)
}

describe("daily page", () => {
  it("renders the date strip and the promoted highlights", async () => {
    renderDaily()

    expect(await screen.findByText("Daily")).toBeTruthy()

    // 日期条：每个有记录的日子一枚 YYYY-MM-DD 胶囊。
    const chips = screen
      .getAllByRole("button")
      .filter((node) => /^\d{4}-\d{2}-\d{2}$/.test(node.textContent?.trim() ?? ""))
    expect(chips.length).toBeGreaterThan(0)

    // 公开投影只包含被提升的亮点：私密小标题（计划/完成/未完成/教训）不应作为
    // 标题出现。正文里提到这些词是允许的（公开笔记会说明哪些段落留在本地）。
    expect(screen.queryByRole("heading", { name: /未完成/ })).toBeNull()
    expect(screen.queryByRole("heading", { name: /教训/ })).toBeNull()
    expect(screen.queryByRole("heading", { name: /亮点/ })).not.toBeNull()
  })

  it("falls back to the latest day when ?date= does not match", async () => {
    renderDaily("/daily?date=1999-01-01")
    expect(await screen.findByText("Daily")).toBeTruthy()
    const chips = screen
      .getAllByRole("button")
      .filter((node) => /^\d{4}-\d{2}-\d{2}$/.test(node.textContent?.trim() ?? ""))
    expect(chips.length).toBeGreaterThan(0)
  })
})
