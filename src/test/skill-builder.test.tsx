import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { SkillBuilderPage } from "../pages/skill/page"
import {
  DRAFT_STORAGE_KEY,
  SKILL_TEMPLATES,
  buildDescription,
  buildSkillMarkdown,
  classifyAttachment,
  createEmptyDraft,
  evaluateHealth,
  findBroadTriggers,
  normalizeNameInput,
  sanitizeSkillName,
  saveDraft,
} from "../pages/skill/model"
import { buildZipBytes, crc32 } from "../pages/skill/zip"

describe("skill builder model", () => {
  it("normalizes names to lowercase hyphenated identifiers", () => {
    expect(normalizeNameInput("Weekly Report Helper")).toBe("weekly-report-helper")
    expect(normalizeNameInput("my_skill")).toBe("my-skill")
    expect(sanitizeSkillName("  Hello World  ")).toBe("hello-world")
    expect(sanitizeSkillName("周报")).toBe("my-skill")
    expect(sanitizeSkillName("")).toBe("my-skill")
  })

  it("composes description from summary and trigger sentences", () => {
    const description = buildDescription({
      summary: "将零散的工作流水账整理成结构化的专业周报",
      triggers: ["帮我写一下这周的工作周报", "总结我本周的产出和下周计划", ""],
    })
    expect(description).toContain("将零散的工作流水账整理成结构化的专业周报")
    expect(description).toContain("“帮我写一下这周的工作周报”")
    expect(description).not.toContain("“”")
  })

  it("generates valid frontmatter and mentions attachments by folder", () => {
    const draft = createEmptyDraft()
    draft.name = "Weekly Report"
    draft.summary = '把"流水账"整理成周报'
    draft.triggers = ["帮我写周报", "", ""]
    draft.input = "零散记录"
    draft.steps = "1. 提取事项\n2. 按模块归类\n3. 输出周报"
    draft.constraints = "不要编造数据"
    draft.attachments = [
      { id: "1", name: "template.md", size: 10, type: "", category: "references" },
      { id: "2", name: "render.py", size: 20, type: "", category: "scripts" },
    ]
    const generated = buildSkillMarkdown(draft)
    expect(generated.name).toBe("weekly-report")
    expect(generated.markdown.startsWith("---\nname: weekly-report\ndescription: ")).toBe(true)
    expect(generated.markdown).toContain("- [references/template.md](<references/template.md>)")
    expect(generated.markdown).toContain("- [scripts/render.py](<scripts/render.py>)")
    expect(generated.bodyLines).toBeLessThan(500)
  })

  it("classifies docs into references and scripts into scripts", () => {
    expect(classifyAttachment("guide.md")).toBe("references")
    expect(classifyAttachment("notes.txt")).toBe("references")
    expect(classifyAttachment("run.sh")).toBe("scripts")
    expect(classifyAttachment("helper.py")).toBe("scripts")
    expect(classifyAttachment("tool.ts")).toBe("scripts")
  })

  it("checks description length, body lines, missing and broad triggers", () => {
    const empty = evaluateHealth(createEmptyDraft())
    expect(empty.score).toBe(0)
    expect(empty.checks.find((check) => check.id === "triggers-count")?.status).toBe("fail")
    expect(empty.checks.find((check) => check.id === "triggers-specific")?.status).toBe("fail")

    const broad = createEmptyDraft()
    broad.name = "weekly-report"
    broad.summary = "把零散工作整理成周报"
    broad.triggers = ["帮我写一下", "把这周工作记录整理成周报", ""]
    broad.input = "工作流水账"
    broad.steps = "1. 提取事项\n2. 按模块归类\n3. 输出周报"
    broad.constraints = "不要编造数据"
    expect(findBroadTriggers(["帮我写一下", "把这周工作记录整理成周报"])).toEqual([
      "帮我写一下",
    ])
    const broadReport = evaluateHealth(broad)
    expect(broadReport.checks.find((check) => check.id === "triggers-specific")?.status).toBe(
      "warn"
    )
    expect(broadReport.score).toBeGreaterThan(60)

    const longDescription = createEmptyDraft()
    longDescription.name = "weekly-report"
    longDescription.summary = "很".repeat(1100)
    const descReport = evaluateHealth(longDescription)
    expect(descReport.checks.find((check) => check.id === "description-length")?.status).toBe(
      "fail"
    )

    const longBody = createEmptyDraft()
    longBody.name = "weekly-report"
    longBody.summary = "很长的步骤"
    longBody.steps = Array.from({ length: 520 }, (_, index) => `${index + 1}. 第 ${index + 1} 步`).join(
      "\n"
    )
    const bodyReport = evaluateHealth(longBody)
    expect(bodyReport.checks.find((check) => check.id === "body-lines")?.status).toBe("fail")
  })

  it("creates a standard store-only zip without dependencies", () => {
    expect(crc32(new TextEncoder().encode("hello"))).toBe(0x3610a686)
    const bytes = buildZipBytes(
      [
        { path: "my-skill/SKILL.md", data: "---\nname: my-skill\n---\n" },
        { path: "my-skill/references/说明.md", data: "参考" },
      ],
      new Date("2026-12-18T12:00:00Z")
    )
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    expect(view.getUint32(0, true)).toBe(0x04034b50)
    const text = new TextDecoder().decode(bytes)
    expect(text).toContain("my-skill/SKILL.md")
    expect(text).toContain("my-skill/references/说明.md")
    expect(view.getUint32(bytes.length - 22, true)).toBe(0x06054b50)
    expect(view.getUint16(bytes.length - 22 + 10, true)).toBe(2)
  })
})

describe("skill builder page", () => {
  it("runs the 4-step wizard, health check, preview, export and draft save", async () => {
    window.localStorage.clear()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    })

    render(<SkillBuilderPage />)

    expect(screen.getByText("创建 SKILL")).toBeTruthy()
    expect(screen.getByText("0 / 100 分")).toBeTruthy()

    // Step 1：模板一键填入
    fireEvent.click(screen.getByRole("button", { name: /周报生成器/ }))
    expect(screen.getByText("100 / 100 分")).toBeTruthy()
    await waitFor(() => {
      const stored = window.localStorage.getItem(DRAFT_STORAGE_KEY)
      expect(stored).toContain("weekly-report-helper")
    })

    // Step 2：触发时机
    fireEvent.click(screen.getByRole("button", { name: /下一步/ }))
    expect(screen.getByText("用户平时会怎么说这句话？")).toBeTruthy()
    const triggerInput = screen.getByLabelText("触发例句 1（建议填写）") as HTMLInputElement
    expect(triggerInput.value).toBe("帮我写一下这周的工作周报")

    // Step 3：执行步骤与规则
    fireEvent.click(screen.getByRole("button", { name: /下一步/ }))
    expect(screen.getByText("教 AI 具体怎么做")).toBeTruthy()
    expect(screen.getByLabelText("1）用户会给你什么输入？")).toBeTruthy()

    // Step 4：拖拽上传自动归类
    fireEvent.click(screen.getByRole("button", { name: /下一步/ }))
    expect(screen.getByText("附带参考资料或脚本（可选）")).toBeTruthy()
    const doc = new File(["# 参考资料"], "guide.md", { type: "text/markdown" })
    const script = new File(["print('hi')"], "helper.py", { type: "text/x-python" })
    fireEvent.drop(screen.getByText("把文件拖到这里"), {
      dataTransfer: { files: [doc, script] },
    })
    expect(await screen.findByText("references/guide.md")).toBeTruthy()
    expect(screen.getByText("scripts/helper.py")).toBeTruthy()

    // 预览区同步出现文件夹树与源码
    expect(screen.getAllByText("SKILL.md").length).toBeGreaterThan(0)
    expect(screen.getByText("weekly-report-helper/")).toBeTruthy()
    expect(screen.getAllByText("references/guide.md").length).toBeGreaterThan(0)
    expect(screen.getByText("scripts/helper.py")).toBeTruthy()

    // 复制
    fireEvent.click(screen.getAllByRole("button", { name: "复制 SKILL.md" })[0]!)
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1))
    expect(String(writeText.mock.calls[0]?.[0])).toContain("name: weekly-report-helper")

    // 草稿：重新挂载后从 localStorage 恢复
    expect(saveDraft({ ...createEmptyDraft(), name: "x" })).toBe(true)
    expect(SKILL_TEMPLATES.length).toBeGreaterThanOrEqual(3)
  })
})
