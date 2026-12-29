import { useEffect, useMemo, useRef, useState } from "react"
import type { ChangeEvent, DragEvent } from "react"
import { Badge, Button, Input, Textarea, cn } from "@ui"
import {
  SoftChevronLeft,
  SoftChevronRight,
  SoftFileText,
  SoftFolder,
  SoftPackage,
} from "../../components/icons/soft-icons"
import {
  SKILL_TEMPLATES,
  buildSkillMarkdown,
  charCount,
  classifyAttachment,
  cleanFileName,
  createEmptyDraft,
  evaluateHealth,
  findBroadTriggers,
  formatBytes,
  isAllowedNameInput,
  loadDraft,
  normalizeNameInput,
  sanitizeSkillName,
  saveDraft,
  type AttachmentCategory,
  type HealthCheck,
  type SkillAttachment,
  type SkillDraft,
  type SkillTemplate,
  type TriggerTuple,
} from "./model"
import { createZipBlob, type ZipEntry } from "./zip"

const STEPS = [
  { title: "基本身份", caption: "叫什么、做什么" },
  { title: "触发时机", caption: "用户会怎么说" },
  { title: "执行步骤", caption: "怎么做、不能做什么" },
  { title: "附带资料", caption: "参考文档或脚本" },
] as const

const TRIGGER_PLACEHOLDERS = [
  "例如：帮我写一下这周的工作周报",
  "例如：把这些零散记录整理成周报汇报",
  "选填，例如：总结我本周的产出和下周计划",
]

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function legacyCopy(text: string): boolean {
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.top = "0"
  textarea.style.left = "0"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.select()
  let ok = false
  try {
    ok = document.execCommand("copy")
  } catch {
    ok = false
  }
  textarea.remove()
  return ok
}

/* ── 健康度仪表盘 ── */

function ScoreGauge({ score }: { score: number }) {
  const radius = 42
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, score))
  const dash = (clamped / 100) * circumference
  const tone =
    score >= 85 ? "text-emerald-500" : score >= 60 ? "text-amber-500" : "text-red-500"

  return (
    <div
      role="img"
      aria-label={`健康度 ${score} 分（满分 100）`}
      className={cn("relative size-24 shrink-0", tone)}
    >
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="9"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          className="transition-[stroke-dasharray] duration-300"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-foreground text-2xl leading-none font-semibold tabular-nums">
          {score}
        </span>
        <span className="text-muted-foreground mt-1 text-[10px]">健康度</span>
      </div>
    </div>
  )
}

const STATUS_DOT: Record<HealthCheck["status"], string> = {
  pass: "bg-emerald-500",
  warn: "bg-amber-500",
  fail: "bg-red-500",
}

const STATUS_BOX: Record<HealthCheck["status"], string> = {
  pass: "border-border/60 bg-transparent",
  warn: "border-amber-500/30 bg-amber-500/5",
  fail: "border-red-500/30 bg-red-500/5",
}

/* ── 右栏：文件夹树 ── */

function FolderTree({
  name,
  markdownBytes,
  markdownLines,
  references,
  scripts,
}: {
  name: string
  markdownBytes: number
  markdownLines: number
  references: SkillAttachment[]
  scripts: SkillAttachment[]
}) {
  const renderFiles = (files: SkillAttachment[]) =>
    files.map((file) => (
      <div key={file.id} className="flex items-center gap-1.5">
        <SoftFileText className="text-muted-foreground size-3.5 shrink-0" data-icon />
        <span className="truncate">{file.name}</span>
        <span className="text-muted-foreground shrink-0 text-[10px]">
          {formatBytes(file.size)}
        </span>
      </div>
    ))

  return (
    <div className="border-border bg-muted/30 overflow-x-auto rounded-lg border p-3 font-mono text-[11px] leading-relaxed">
      <div className="min-w-fit">
        <div className="flex items-center gap-1.5 font-medium">
          <SoftFolder className="text-muted-foreground size-3.5 shrink-0" data-icon />
          <span>{name}/</span>
        </div>
        <div className="border-border ml-1.5 flex flex-col gap-1 border-l pl-3">
          <div className="flex items-center gap-1.5">
            <SoftFileText className="text-foreground size-3.5 shrink-0" data-icon />
            <span className="font-medium">SKILL.md</span>
            <span className="text-muted-foreground text-[10px]">
              共 {markdownLines} 行 · {formatBytes(markdownBytes)}
            </span>
          </div>
          {references.length > 0 ? (
            <div>
              <div className="flex items-center gap-1.5">
                <SoftFolder className="text-muted-foreground size-3.5 shrink-0" data-icon />
                <span>references/</span>
              </div>
              <div className="border-border ml-1.5 flex flex-col gap-1 border-l pl-3 pt-1">
                {renderFiles(references)}
              </div>
            </div>
          ) : null}
          {scripts.length > 0 ? (
            <div>
              <div className="flex items-center gap-1.5">
                <SoftFolder className="text-muted-foreground size-3.5 shrink-0" data-icon />
                <span>scripts/</span>
              </div>
              <div className="border-border ml-1.5 flex flex-col gap-1 border-l pl-3 pt-1">
                {renderFiles(scripts)}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/* ── 页面 ── */

export function SkillBuilderPage() {
  const [draft, setDraft] = useState<SkillDraft>(() => loadDraft())
  const [step, setStep] = useState(0)
  const [notice, setNotice] = useState("")
  const [storageOk, setStorageOk] = useState(true)
  const [dragActive, setDragActive] = useState(false)
  const [zipping, setZipping] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)

  const generated = useMemo(() => buildSkillMarkdown(draft), [draft])
  const health = useMemo(() => evaluateHealth(draft), [draft])
  const name = generated.name
  const references = useMemo(
    () => draft.attachments.filter((file) => file.category === "references"),
    [draft.attachments]
  )
  const scripts = useMemo(
    () => draft.attachments.filter((file) => file.category === "scripts"),
    [draft.attachments]
  )

  /* 草稿自动保存到 localStorage（刷新不丢）。 */
  useEffect(() => {
    setStorageOk(saveDraft(draft))
  }, [draft])

  /* 操作提示几秒后自动收起。 */
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(""), 4500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const updateDraft = (patch: Partial<SkillDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }))
  }

  const updateTrigger = (index: number, value: string) => {
    setDraft((prev) => {
      const next = [...prev.triggers] as TriggerTuple
      next[index] = value
      return { ...prev, triggers: next }
    })
  }

  const applyTemplate = (template: SkillTemplate) => {
    setDraft((prev) => ({
      ...prev,
      name: template.values.name,
      summary: template.values.summary,
      triggers: [...template.values.triggers] as TriggerTuple,
      input: template.values.input,
      steps: template.values.steps,
      constraints: template.values.constraints,
    }))
    setNotice(`已填入「${template.title}」模板，可以继续修改任意字段`)
  }

  const templateActive = (template: SkillTemplate) =>
    draft.name === template.values.name &&
    draft.summary === template.values.summary &&
    draft.triggers.every((trigger, index) => trigger === template.values.triggers[index])

  const resetAll = () => {
    if (!window.confirm("确定清空当前草稿吗？已填写的内容会被清空。")) return
    setDraft(createEmptyDraft())
    setStep(0)
    setNotice("已清空草稿，可以重新开始")
  }

  const addFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList)
    if (incoming.length === 0) return
    setDraft((prev) => {
      const next = [...prev.attachments]
      for (const file of incoming) {
        const fileName = cleanFileName(file.name)
        const meta: SkillAttachment = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: fileName,
          size: file.size,
          type: file.type,
          category: classifyAttachment(fileName, file.type),
          file,
        }
        const index = next.findIndex((item) => item.name === fileName)
        if (index >= 0) next[index] = meta
        else next.push(meta)
      }
      return { ...prev, attachments: next }
    })
    setNotice(`已添加 ${incoming.length} 个文件，并按类型自动放进 references/ 或 scripts/`)
  }

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) addFiles(event.target.files)
    event.target.value = ""
  }

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current += 1
    setDragActive(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current = Math.max(0, dragDepth.current - 1)
    if (dragDepth.current === 0) setDragActive(false)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "copy"
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepth.current = 0
    setDragActive(false)
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      addFiles(event.dataTransfer.files)
    }
  }

  const toggleAttachmentCategory = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      attachments: prev.attachments.map((file) =>
        file.id === id
          ? {
              ...file,
              category: (file.category === "references" ? "scripts" : "references") as AttachmentCategory,
            }
          : file
      ),
    }))
  }

  const removeAttachment = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((file) => file.id !== id),
    }))
  }

  const copyMarkdown = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(generated.markdown)
        setNotice("已复制 SKILL.md 到剪贴板")
        return
      }
      throw new Error("clipboard unavailable")
    } catch {
      if (legacyCopy(generated.markdown)) {
        setNotice("已复制 SKILL.md 到剪贴板")
      } else {
        setNotice("复制失败：浏览器不允许访问剪贴板，请手动选中源码复制")
      }
    }
  }

  const downloadMarkdown = () => {
    const blob = new Blob([generated.markdown], { type: "text/markdown;charset=utf-8" })
    triggerDownload(blob, "SKILL.md")
    setNotice("已下载 SKILL.md")
  }

  const downloadZip = async () => {
    if (zipping) return
    setZipping(true)
    try {
      const entries: ZipEntry[] = [
        { path: `${name}/SKILL.md`, data: generated.markdown },
      ]
      let missing = 0
      for (const attachment of draft.attachments) {
        if (!attachment.file) {
          missing += 1
          continue
        }
        try {
          const bytes = new Uint8Array(await attachment.file.arrayBuffer())
          entries.push({
            path: `${name}/${attachment.category}/${cleanFileName(attachment.name)}`,
            data: bytes,
          })
        } catch {
          missing += 1
        }
      }
      const blob = createZipBlob(entries)
      triggerDownload(blob, `${name}.zip`)
      setNotice(
        missing > 0
          ? `已打包 ${name}.zip；有 ${missing} 个附件是刷新后恢复的，缺少文件内容未打进 ZIP，请重新拖入后再打包`
          : `已打包并下载 ${name}.zip`
      )
    } catch {
      setNotice("打包失败：请重试，或直接下载 SKILL.md")
    } finally {
      setZipping(false)
    }
  }

  /* 左侧步骤完成状态（用于步骤条上的小绿点）。 */
  const stepDone = [
    Boolean(
      draft.name.trim() &&
        isAllowedNameInput(draft.name) &&
        draft.summary.trim().length >= 2
    ),
    draft.triggers.filter((trigger) => trigger.trim()).length >= 2 &&
      findBroadTriggers(draft.triggers.filter((trigger) => trigger.trim())).length === 0,
    Boolean(draft.input.trim() && draft.steps.trim().length >= 15 && draft.constraints.trim()),
    draft.attachments.length > 0,
  ]

  const summaryHint =
    health.failCount > 0
      ? `还有 ${health.failCount} 项红灯需要处理，按下面的「改法」逐条补齐。`
      : health.warnCount > 0
        ? `还有 ${health.warnCount} 项可以优化，看看下面黄色提示的改法。`
        : health.score >= 85
          ? "规范检查全部通过，可以复制或下载导出了。"
          : "继续填写左侧内容，健康度会实时更新。"

  const markdownLines = generated.markdown.split("\n").length
  const markdownBytes = new TextEncoder().encode(generated.markdown).length
  const descriptionChars = generated.descriptionChars
  const nameInvalidHint =
    draft.name.trim() !== "" && !isAllowedNameInput(draft.name)

  return (
    <div className="bg-background flex h-full min-h-0 flex-col overflow-hidden">
      <div className="min-h-0 flex-1 overflow-y-auto">
        {/* 顶部留白避开全局悬浮视图切换；底部留白避开全局分类菜单。 */}
        <div className="mx-auto w-full max-w-[1640px] px-4 pt-14 pb-24 sm:px-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="bg-primary text-primary-foreground inline-flex size-7 shrink-0 items-center justify-center rounded-lg">
                  <SoftPackage className="size-4" data-icon />
                </span>
                <h1 className="text-foreground text-lg font-semibold tracking-tight">
                  创建 SKILL
                </h1>
              </div>
              <p className="text-muted-foreground mt-1 max-w-2xl text-xs leading-relaxed">
                像填问卷一样回答 4 组问题，自动生成 AI 能读懂、会自己调用的技能文件夹。全程在浏览器本地完成，不会上传任何内容。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="border-border bg-card text-muted-foreground inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px]">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    storageOk ? "bg-emerald-500" : "bg-red-500"
                  )}
                />
                {storageOk
                  ? "草稿自动保存在本机浏览器，刷新不丢"
                  : "本地保存失败：浏览器存储不可用"}
              </span>
              <Button variant="ghost" size="sm" onClick={resetAll}>
                清空重填
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.86fr)_minmax(0,1fr)]">
            {/* ── 左栏：分步向导 ── */}
            <section className="border-border bg-card overflow-hidden rounded-xl border shadow-sm">
              <div className="border-border border-b px-4 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-semibold">分步向导</h2>
                  <span className="text-muted-foreground text-[11px] tabular-nums">
                    第 {step + 1} / {STEPS.length} 步
                  </span>
                </div>
                <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                  {STEPS.map((item, index) => {
                    const active = index === step
                    return (
                      <button
                        key={item.title}
                        type="button"
                        aria-current={active ? "step" : undefined}
                        onClick={() => setStep(index)}
                        className={cn(
                          "rounded-lg border px-2 py-1.5 text-left transition-colors",
                          active
                            ? "border-primary bg-primary/5"
                            : "border-border hover:bg-muted/60"
                        )}
                      >
                        <span className="flex items-center justify-between gap-1">
                          <span
                            className={cn(
                              "text-[10px] font-medium tabular-nums",
                              active ? "text-foreground" : "text-muted-foreground"
                            )}
                          >
                            Step {index + 1}
                          </span>
                          {stepDone[index] ? (
                            <span
                              title="这一步已填写"
                              className="size-1.5 shrink-0 rounded-full bg-emerald-500"
                            />
                          ) : null}
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 block truncate text-[11px] font-medium",
                            active ? "text-foreground" : "text-muted-foreground"
                          )}
                        >
                          {item.title}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-4 p-4">
                {step === 0 ? (
                  <>
                    <div>
                      <h3 className="text-foreground text-sm font-semibold">
                        这个技能叫什么、做什么？
                      </h3>
                      <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                        先起一个英文标识（文件夹名），再用一句大白话说明它能帮用户解决什么问题。
                      </p>
                    </div>

                    <div>
                      <p className="text-foreground text-xs font-medium">
                        从模板开始（可选）
                      </p>
                      <p className="text-muted-foreground mt-0.5 text-[11px]">
                        点一下自动填好示例，再按需要改；也可以直接从空白填写。
                      </p>
                      <div className="mt-2 grid gap-2 sm:grid-cols-3">
                        {SKILL_TEMPLATES.map((template) => {
                          const active = templateActive(template)
                          return (
                            <button
                              key={template.id}
                              type="button"
                              onClick={() => applyTemplate(template)}
                              aria-pressed={active}
                              className={cn(
                                "hover:border-primary/60 hover:bg-muted/50 rounded-lg border p-2.5 text-left transition-colors",
                                active ? "border-primary bg-primary/5" : "border-border"
                              )}
                            >
                              <span className="text-foreground block text-xs font-medium">
                                {template.title}
                              </span>
                              <span className="text-muted-foreground mt-0.5 block text-[11px] leading-snug">
                                {template.blurb}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="skill-name"
                        className="text-foreground block text-xs font-medium"
                      >
                        技能名称（英文标识）
                      </label>
                      <Input
                        id="skill-name"
                        value={draft.name}
                        onChange={(event) =>
                          updateDraft({ name: normalizeNameInput(event.target.value) })
                        }
                        placeholder="例如：weekly-report-helper"
                        spellCheck={false}
                        autoComplete="off"
                        aria-invalid={nameInvalidHint}
                        className="mt-1.5 font-mono"
                      />
                      <p
                        className={cn(
                          "mt-1.5 text-[11px] leading-relaxed",
                          nameInvalidHint ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
                        )}
                      >
                        {nameInvalidHint ? (
                          "只能使用小写英文字母、数字和连字符；中文无法作为文件夹名，请改成英文（中文可写在下面的概括里）。"
                        ) : (
                          <>
                            输入时会自动转成小写和连字符。最终文件夹名：
                            <code className="bg-muted text-foreground rounded px-1 py-0.5 font-mono">
                              {name}
                            </code>
                          </>
                        )}
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="skill-summary"
                        className="text-foreground block text-xs font-medium"
                      >
                        一句话概括它帮用户做什么
                      </label>
                      <Input
                        id="skill-summary"
                        value={draft.summary}
                        onChange={(event) => updateDraft({ summary: event.target.value })}
                        placeholder="例如：把零散的工作记录整理成结构化周报"
                        className="mt-1.5"
                      />
                      <p className="text-muted-foreground mt-1.5 text-[11px] leading-relaxed">
                        写清楚「处理什么对象 + 产出什么」，AI 会把它放进 description 里。
                      </p>
                    </div>
                  </>
                ) : null}

                {step === 1 ? (
                  <>
                    <div>
                      <h3 className="text-foreground text-sm font-semibold">
                        用户平时会怎么说这句话？
                      </h3>
                      <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                        写出 2~3 句用户真的会说的话，越自然越好。系统会自动把它们拼成高触发率的 description，不用自己写 YAML。
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {[0, 1, 2].map((index) => (
                        <div key={index} className="flex items-start gap-2">
                          <span className="bg-muted text-muted-foreground mt-1 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-medium">
                            你
                          </span>
                          <div className="border-border bg-muted/50 min-w-0 flex-1 rounded-2xl rounded-tl-sm border px-3 py-2">
                            <label
                              htmlFor={`skill-trigger-${index}`}
                              className="text-muted-foreground block text-[10px]"
                            >
                              {index < 2 ? `触发例句 ${index + 1}（建议填写）` : "触发例句 3（选填）"}
                            </label>
                            <Input
                              id={`skill-trigger-${index}`}
                              value={draft.triggers[index] ?? ""}
                              onChange={(event) => updateTrigger(index, event.target.value)}
                              placeholder={TRIGGER_PLACEHOLDERS[index]}
                              className="mt-0.5 h-7 rounded-none border-0 bg-transparent px-0 py-0 shadow-none focus-visible:ring-0 dark:bg-transparent"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-border bg-muted/40 rounded-lg border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-foreground text-[11px] font-medium">
                          自动拼出的触发描述（description）
                        </span>
                        <span
                          className={cn(
                            "text-[11px] tabular-nums",
                            descriptionChars > 1024
                              ? "font-medium text-red-500"
                              : descriptionChars > 900
                                ? "text-amber-600 dark:text-amber-400"
                                : "text-muted-foreground"
                          )}
                        >
                          {descriptionChars} / 1024
                        </span>
                      </div>
                      <p className="text-muted-foreground mt-1.5 text-[11px] leading-relaxed break-words">
                        {generated.description}
                      </p>
                      {descriptionChars > 1024 ? (
                        <p className="mt-1.5 text-[11px] leading-relaxed text-red-500">
                          超过 1024 字符上限，AI 客户端会截断。改法：压缩一句话概括，或删掉最弱的一条触发例句。
                        </p>
                      ) : (
                        <p className="text-muted-foreground mt-1.5 text-[10px] leading-relaxed">
                          这段文字会放进 SKILL.md 头部，AI 靠它判断什么时候唤醒这个技能。
                        </p>
                      )}
                    </div>
                  </>
                ) : null}

                {step === 2 ? (
                  <>
                    <div>
                      <h3 className="text-foreground text-sm font-semibold">
                        教 AI 具体怎么做
                      </h3>
                      <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                        分三个问题写清楚：给什么输入、按哪几步做、绝对不能做什么。写得越具体，AI 越不容易自由发挥。
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="skill-input"
                        className="text-foreground block text-xs font-medium"
                      >
                        1）用户会给你什么输入？
                      </label>
                      <Textarea
                        id="skill-input"
                        rows={2}
                        value={draft.input}
                        onChange={(event) => updateDraft({ input: event.target.value })}
                        placeholder="例如：用户本周的零散工作记录、待办清单或口述的流水账"
                        className="mt-1.5 min-h-16 text-[13px] leading-relaxed"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="skill-steps"
                        className="text-foreground block text-xs font-medium"
                      >
                        2）按哪几步处理？
                      </label>
                      <Textarea
                        id="skill-steps"
                        rows={6}
                        value={draft.steps}
                        onChange={(event) => updateDraft({ steps: event.target.value })}
                        placeholder={
                          "建议按 1、2、3 分条列：\n1. 提取用户提供的所有零散事项\n2. 按【本周核心产出】、【遇到的问题】、【下周计划】分类\n3. 用简洁、结果导向的语言润色输出"
                        }
                        className="mt-1.5 min-h-36 text-[13px] leading-relaxed"
                      />
                      <p className="text-muted-foreground mt-1.5 text-[11px] leading-relaxed">
                        每步写清「做什么 + 产出什么」，正文会自动按原样写进 SKILL.md。
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="skill-constraints"
                        className="text-foreground block text-xs font-medium"
                      >
                        3）绝对不能做什么？
                      </label>
                      <Textarea
                        id="skill-constraints"
                        rows={3}
                        value={draft.constraints}
                        onChange={(event) => updateDraft({ constraints: event.target.value })}
                        placeholder="例如：严禁凭空捏造用户未提及的数据或项目成果；如果信息缺失，先向用户反问补充。"
                        className="mt-1.5 min-h-20 text-[13px] leading-relaxed"
                      />
                      <p className="text-muted-foreground mt-1.5 text-[11px] leading-relaxed">
                        写下防止 AI 瞎编的底线，比如不能编造数据、不能改原意、缺信息要先追问。
                      </p>
                    </div>
                  </>
                ) : null}

                {step === 3 ? (
                  <>
                    <div>
                      <h3 className="text-foreground text-sm font-semibold">
                        附带参考资料或脚本（可选）
                      </h3>
                      <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                        把参考文档和脚本拖进来，会自动分好文件夹：文档进{" "}
                        <code className="bg-muted text-foreground rounded px-1 font-mono">references/</code>
                        ，脚本（.py / .sh / .js / .ts 等）进{" "}
                        <code className="bg-muted text-foreground rounded px-1 font-mono">scripts/</code>。
                      </p>
                    </div>

                    <div
                      onDragEnter={handleDragEnter}
                      onDragLeave={handleDragLeave}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className={cn(
                        "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
                        dragActive
                          ? "border-primary bg-primary/5"
                          : "border-border bg-muted/20 hover:bg-muted/40"
                      )}
                    >
                      <SoftFolder className="text-muted-foreground size-6" data-icon />
                      <div>
                        <p className="text-foreground text-xs font-medium">
                          {dragActive ? "松手即可添加文件" : "把文件拖到这里"}
                        </p>
                        <p className="text-muted-foreground mt-0.5 text-[11px]">
                          或者点下面的按钮选择文件，可一次选多个
                        </p>
                      </div>
                      <input
                        ref={fileInputRef}
                        id="skill-attachments"
                        type="file"
                        multiple
                        aria-label="选择要附带的参考文档或脚本"
                        onChange={handleFileInput}
                        className="sr-only"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        选择文件
                      </Button>
                    </div>

                    {draft.attachments.length > 0 ? (
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <p className="text-foreground text-xs font-medium">
                            已添加 {draft.attachments.length} 个文件
                          </p>
                          <span className="text-muted-foreground text-[10px]">
                            references {references.length} · scripts {scripts.length}
                          </span>
                        </div>
                        <ul className="space-y-1.5">
                          {draft.attachments.map((attachment) => (
                            <li
                              key={attachment.id}
                              className="border-border bg-card flex items-center gap-2 rounded-lg border px-2.5 py-2"
                            >
                              <SoftFolder
                                className="text-muted-foreground size-3.5 shrink-0"
                                data-icon
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-foreground truncate font-mono text-[11px]">
                                  {attachment.category}/{attachment.name}
                                </p>
                                <p className="text-muted-foreground mt-0.5 truncate text-[10px]">
                                  {formatBytes(attachment.size)} ·{" "}
                                  {attachment.file
                                    ? "内容已载入，可打包进 ZIP"
                                    : "草稿恢复：仅保留文件名，重新拖入同名文件即可打包内容"}
                                </p>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => toggleAttachmentCategory(attachment.id)}
                              >
                                {attachment.category === "references"
                                  ? "改放 scripts/"
                                  : "改放 references/"}
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                aria-label={`移除 ${attachment.name}`}
                                onClick={() => removeAttachment(attachment.id)}
                              >
                                移除
                              </Button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-[11px] leading-relaxed">
                        还没有附带文件。不添加也可以生成 SKILL.md；如果说明很长，建议把细节写成文档放进 references/，让正文保持精简。
                      </p>
                    )}
                  </>
                ) : null}
              </div>

              <div className="border-border flex items-center justify-between gap-2 border-t px-4 py-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStep((prev) => Math.max(0, prev - 1))}
                  disabled={step === 0}
                >
                  <SoftChevronLeft className="size-3" data-icon="inline-start" />
                  上一步
                </Button>
                <span className="text-muted-foreground hidden min-w-0 flex-1 truncate text-center text-[11px] sm:block">
                  {step < STEPS.length - 1
                    ? `下一步：${STEPS[step + 1]!.caption}`
                    : "填完后在右侧复制或下载"}
                </span>
                {step < STEPS.length - 1 ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setStep((prev) => Math.min(STEPS.length - 1, prev + 1))}
                  >
                    下一步
                    <SoftChevronRight className="size-3" data-icon="inline-end" />
                  </Button>
                ) : (
                  <Button type="button" size="sm" variant="secondary" onClick={copyMarkdown}>
                    复制 SKILL.md
                  </Button>
                )}
              </div>
            </section>

            {/* ── 中栏：实时体检 ── */}
            <section className="border-border bg-card overflow-hidden rounded-xl border shadow-sm">
              <div className="border-border flex items-center justify-between gap-2 border-b px-4 py-3">
                <div>
                  <h2 className="text-sm font-semibold">实时体检</h2>
                  <p className="text-muted-foreground mt-0.5 text-[11px]">
                    边填边检查，红灯项会告诉你怎么改
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums",
                    health.score >= 85
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : health.score >= 60
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-red-500/10 text-red-600 dark:text-red-400"
                  )}
                >
                  {health.score} / 100 分
                </span>
              </div>

              <div className="flex items-center gap-4 px-4 py-4">
                <ScoreGauge score={health.score} />
                <div className="min-w-0">
                  <p className="text-foreground text-sm font-semibold">{health.levelLabel}</p>
                  <p className="text-muted-foreground mt-1 text-[11px] leading-relaxed">
                    {summaryHint}
                  </p>
                  <div className="text-muted-foreground mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-emerald-500" />
                      通过 {health.passCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-amber-500" />
                      提醒 {health.warnCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="size-1.5 rounded-full bg-red-500" />
                      待改 {health.failCount}
                    </span>
                  </div>
                </div>
              </div>

              <ul className="border-border space-y-2 border-t px-4 py-3">
                {health.checks.map((check) => (
                  <li
                    key={check.id}
                    className={cn("rounded-lg border px-2.5 py-2", STATUS_BOX[check.status])}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1 size-2 shrink-0 rounded-full",
                          STATUS_DOT[check.status]
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-foreground text-[11px] font-medium">
                            {check.label}
                          </span>
                          <span className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
                            {check.points} / {check.maxPoints} 分
                          </span>
                        </div>
                        <p className="text-muted-foreground mt-0.5 text-[11px] leading-relaxed break-words">
                          {check.detail}
                        </p>
                        {check.hint ? (
                          <p className="text-foreground/80 mt-1 text-[11px] leading-relaxed">
                            <span className="font-medium">改法：</span>
                            {check.hint}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* ── 右栏：所见即所得 ── */}
            <section className="border-border bg-card overflow-hidden rounded-xl border shadow-sm">
              <div className="border-border flex items-center justify-between gap-2 border-b px-4 py-3">
                <div>
                  <h2 className="text-sm font-semibold">所见即所得</h2>
                  <p className="text-muted-foreground mt-0.5 text-[11px]">
                    左边改一个字，这里立刻更新
                  </p>
                </div>
                <Badge variant="muted" className="shrink-0">
                  {name}
                </Badge>
              </div>

              <div className="border-border flex flex-wrap gap-1.5 border-b px-4 py-2.5">
                <Button type="button" size="sm" onClick={copyMarkdown}>
                  复制 SKILL.md
                </Button>
                <Button type="button" size="sm" variant="outline" onClick={downloadMarkdown}>
                  下载 SKILL.md
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={downloadZip}
                  disabled={zipping}
                >
                  {zipping ? "打包中…" : "打包下载 ZIP"}
                </Button>
              </div>

              <div role="status" aria-live="polite">
                {notice ? (
                  <p className="border-border bg-muted/50 text-foreground border-b px-4 py-2 text-[11px] leading-relaxed">
                    {notice}
                  </p>
                ) : null}
              </div>

              <div className="px-4 py-3">
                <p className="text-muted-foreground mb-2 text-[11px] font-medium">
                  生成的文件夹结构
                </p>
                <FolderTree
                  name={name}
                  markdownBytes={markdownBytes}
                  markdownLines={markdownLines}
                  references={references}
                  scripts={scripts}
                />
                <p className="text-muted-foreground mt-2 text-[10px] leading-relaxed">
                  ZIP 解压后就是这个结构；单独下载的 SKILL.md 也可以直接放进同名文件夹使用。
                </p>
              </div>

              <div className="border-border border-t px-4 py-3">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-muted-foreground text-[11px] font-medium">
                    SKILL.md 源码
                  </p>
                  <span className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
                    正文 {generated.bodyLines} 行 · description {descriptionChars} 字
                  </span>
                </div>
                <pre className="border-border bg-muted/40 text-foreground max-h-[560px] overflow-auto rounded-lg border p-3 font-mono text-[11px] leading-relaxed break-words whitespace-pre-wrap">
                  {generated.markdown}
                </pre>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
