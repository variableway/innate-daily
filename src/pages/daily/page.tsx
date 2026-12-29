import { useMemo } from "react"
import { useNavigate, useSearch } from "@tanstack/react-router"
import { cn } from "@ui"
import { BlogViewer } from "../../components/writing/blog-viewer"
import {
  WritingEmptyState,
  WritingErrorState,
  WritingLoadingState,
} from "../../components/writing/writing-status"
import { useWritingContent } from "../../lib/content/use-writing-content"

interface DailySearch {
  date?: string
}

function dayOf(date: string): string {
  return date.slice(0, 10)
}

/**
 * /daily：每日亮点的只读投影。
 *
 * 原始笔记在 private/daily/（不入库、不进构建），这里只显示被提升到
 * docs/daily/ 且 status: published 的部分——计划、完成、未完成与教训都留在本地。
 * 日期条来自文件名/date 字段，不需要后端。
 */
export function DailyPage() {
  const { posts, loading, error } = useWritingContent("published")
  const search = useSearch({ strict: false }) as DailySearch
  const navigate = useNavigate()

  const dailies = useMemo(
    () =>
      posts.filter(
        (post) => post.folder.split("/").filter(Boolean)[0] === "daily"
      ),
    [posts]
  )

  if (loading) return <WritingLoadingState />
  if (error) return <WritingErrorState message={error} />
  if (dailies.length === 0) {
    return (
      <WritingEmptyState message="还没有已发布的每日亮点。原始笔记在 private/daily/，提升到 docs/daily/ 之后才会出现在这里。" />
    )
  }

  // posts 已按日期倒序；?date= 命中不到时退回最新一天。
  const active =
    dailies.find((post) => dayOf(post.date) === search.date) ?? dailies[0]!

  return (
    <div className="bg-background flex h-full min-h-0 flex-col overflow-hidden">
      <header className="border-border flex h-12 shrink-0 items-center gap-2 border-b px-4 sm:px-6">
        <span className="text-foreground text-sm font-semibold">Daily</span>
        <span className="text-muted-foreground text-xs tabular-nums">
          {dailies.length} 天
        </span>
      </header>

      {/* 日期条：有记录的日子点亮，点选写回 ?date=。 */}
      <div className="border-border flex shrink-0 items-center gap-1.5 overflow-x-auto border-b px-4 py-2 sm:px-6">
        {dailies.map((post) => {
          const day = dayOf(post.date)
          const isActive = day === dayOf(active.date)
          return (
            <button
              key={post.slug}
              type="button"
              aria-pressed={isActive}
              onClick={() => navigate({ to: "/daily", search: { date: day } })}
              className={cn(
                "text-muted-foreground hover:text-foreground shrink-0 rounded-full border px-2.5 py-1 text-xs tabular-nums transition-colors",
                isActive && "border-border bg-card text-foreground font-medium shadow-sm"
              )}
            >
              {day}
            </button>
          )
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <BlogViewer
          title={active.title}
          content={active.content}
          excerpt={active.excerpt || ""}
          date={new Date(active.date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
          author={active.author}
          category={active.category}
          tags={active.tags}
          readingTime={active.readingTime || 1}
          toc={active.toc}
          showToc
        />
      </div>
    </div>
  )
}
