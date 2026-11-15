import path from "node:path"
import { fileURLToPath } from "node:url"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

const pkgDir = path.dirname(fileURLToPath(import.meta.url))
const source =
  process.env.VITE_WRITING_SOURCE === "docs"
    ? "docs"
    : process.env.VITE_WRITING_SOURCE === "use-cases"
      ? "use-cases"
      : "all"

export default defineConfig({
  root: pkgDir,
  plugins: [react()],
  resolve: {
    alias: {
      // 与 vite.config.ts 保持一致：@ui 指向仓库内 vendored 的 UI 组件。
      // vitest 不继承 vite.config.ts 的 alias，漏配会让测试解析不到该路径。
      "@ui": path.resolve(pkgDir, "src/components/ui/index.ts"),
      "#writing-files": path.resolve(
        pkgDir,
        `src/lib/content/bundled-files.${source}.ts`
      ),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
})
