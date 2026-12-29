/**
 * 「创建 SKILL」静态页的纯逻辑：表单模型、模板、SKILL.md 生成与实时体检。
 * 不依赖 DOM，便于页面与单测共用。
 */

export type AttachmentCategory = "references" | "scripts"

export interface SkillAttachment {
  id: string
  /** 文件名（已去掉路径部分）。 */
  name: string
  size: number
  type: string
  /** 自动归类结果：文档进 references/，脚本进 scripts/。 */
  category: AttachmentCategory
  /** 文件内容不写入 localStorage；刷新后恢复的附件没有这个字段。 */
  file?: File
}

export type TriggerTuple = [string, string, string]

export interface SkillDraft {
  name: string
  summary: string
  triggers: TriggerTuple
  /** 用户会提供什么输入。 */
  input: string
  /** 按哪几步处理。 */
  steps: string
  /** 绝对不能做什么。 */
  constraints: string
  attachments: SkillAttachment[]
}

export interface SkillTemplate {
  id: string
  title: string
  blurb: string
  values: Pick<SkillDraft, "name" | "summary" | "triggers" | "input" | "steps" | "constraints">
}

export const DESCRIPTION_LIMIT = 1024
export const BODY_LINE_LIMIT = 500

export const EMPTY_DESCRIPTION_SUMMARY = "执行特定领域的辅助任务。"

export function createEmptyDraft(): SkillDraft {
  return {
    name: "",
    summary: "",
    triggers: ["", "", ""],
    input: "",
    steps: "",
    constraints: "",
    attachments: [],
  }
}

export const SKILL_TEMPLATES: SkillTemplate[] = [
  {
    id: "weekly-report",
    title: "周报生成器",
    blurb: "把零散工作流水账整理成结构化周报",
    values: {
      name: "weekly-report-helper",
      summary: "将零散的工作流水账整理成结构化的专业周报",
      triggers: [
        "帮我写一下这周的工作周报",
        "把这些零散记录整理成周报汇报",
        "总结我本周的产出和下周计划",
      ],
      input: "用户本周的零散工作记录、待办事项、会议要点，或直接口述的流水账",
      steps: [
        "1. 提取用户提供的所有零散工作事项",
        "2. 按【本周核心产出】、【风险与卡点】、【下周工作计划】三个模块分类",
        "3. 将口语化描述转化为结果导向的动词短语",
      ].join("\n"),
      constraints:
        "严禁凭空捏造用户未提及的数据或项目成果；如果缺少下周计划，输出后主动询问是否需要补充。",
    },
  },
  {
    id: "copy-polisher",
    title: "文章润色专家",
    blurb: "去掉 AI 腔和废话，改写成自然大白话",
    values: {
      name: "plain-copy-polisher",
      summary: "去除文章中的 AI 腔和冗余废话，改写为自然流畅的大白话",
      triggers: [
        "帮我润色一下这段文字，去掉 AI 味",
        "把这段话改得更通俗易懂",
        "这段话读起来太生硬，帮我改自然一点",
      ],
      input: "用户发来的一段文字或文章草稿",
      steps: [
        "1. 识别原文中的套话（如“总而言之”、“赋能”、“抓手”等）",
        "2. 拆分超过 30 字的长难句为短句",
        "3. 保留原意的同时，用日常口语重新组织段落",
      ].join("\n"),
      constraints:
        "不要改变原文的核心观点和专有名词；改写后附带简短的修改说明。",
    },
  },
  {
    id: "meeting-notes",
    title: "会议纪要整理",
    blurb: "把会议记录整理成带待办和负责人的纪要",
    values: {
      name: "meeting-notes-organizer",
      summary: "把零散的会议记录整理成带待办事项和责任人的会议纪要",
      triggers: [
        "帮我把今天的会议记录整理成纪要",
        "把这些讨论要点总结成会议纪要",
        "整理一下这次会议谁负责做什么",
      ],
      input: "会议录音转写文字、随手记的会议要点或相关聊天记录",
      steps: [
        "1. 通读会议记录，识别议题、结论、待办三类信息",
        "2. 按「会议主题 / 关键结论 / 待办事项（负责人 + 截止时间）/ 待确认问题」四部分输出",
        "3. 未明确负责人的待办统一标记为「待指派」",
      ].join("\n"),
      constraints:
        "不要替参会人编造结论或承诺；原文没提到负责人和截止时间时标注「待确认」。",
    },
  },
]

/* ── 名称规范化 ── */

/** 输入时的实时规范化：小写、空格/下划线转连字符、去掉不合法的标点。 */
export function normalizeNameInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+/, "")
}

/** 最终文件夹/name 字段使用的标识：只保留小写字母、数字和连字符。 */
export function sanitizeSkillName(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "")
  return cleaned || "my-skill"
}

/** 名称是否只由允许的字符组成（允许大小写、空格、下划线，会被自动转换）。 */
export function isAllowedNameInput(raw: string): boolean {
  const trimmed = raw.trim()
  if (!trimmed) return false
  return /^[a-zA-Z0-9\s_-]+$/.test(trimmed)
}

/* ── description 拼装 ── */

function cleanInline(text: string): string {
  return text.replace(/\s+/g, " ").trim()
}

/** 把「一句话概括」和 3 条触发例句拼成高触发率的 description。 */
export function buildDescription(draft: Pick<SkillDraft, "summary" | "triggers">): string {
  const summary = cleanInline(draft.summary) || EMPTY_DESCRIPTION_SUMMARY
  const triggers = draft.triggers.map(cleanInline).filter(Boolean)
  if (triggers.length === 0) return summary
  const quoted = triggers.map((trigger) => `“${trigger.replace(/[。.!！?？]+$/u, "")}”`)
  return `${summary} 当用户说出类似 ${quoted.join("、")} 这类话时使用。`
}

/* ── SKILL.md 生成 ── */

export function cleanFileName(raw: string): string {
  const base = raw.split(/[\\/]/).pop() ?? ""
  return base.replace(/[\u0000-\u001f\u007f]/g, "").trim() || "untitled"
}

function fallbackSteps(): string {
  return "1. 理解用户要处理的内容和期望产出\n2. 按约定格式整理并输出结果"
}

function defaultConstraints(): string {
  return "不要编造用户没有提供的信息；信息不足时先向用户确认。"
}

function markdownLink(category: AttachmentCategory, fileName: string): string {
  const path = `${category}/${fileName}`
  return `[${path}](<${path}>)`
}

export interface GeneratedSkill {
  name: string
  description: string
  descriptionChars: number
  markdown: string
  bodyLines: number
}

export function buildSkillMarkdown(draft: SkillDraft): GeneratedSkill {
  const name = sanitizeSkillName(draft.name)
  const description = buildDescription(draft)
  const summary = draft.summary.trim()
  const triggers = draft.triggers.map((trigger) => trigger.trim()).filter(Boolean)
  const input = draft.input.trim()
  const steps = draft.steps.trim()
  const constraints = draft.constraints.trim()

  const references = draft.attachments.filter(
    (attachment) => attachment.category === "references"
  )
  const scripts = draft.attachments.filter(
    (attachment) => attachment.category === "scripts"
  )

  const bodyLines: string[] = [
    `# ${name}`,
    "",
    "## 一句话说明",
    summary || "（尚未填写一句话说明）",
    "",
    "## 什么时候用",
  ]

  if (triggers.length > 0) {
    bodyLines.push("当用户说出类似下面的话时使用本技能：")
    for (const trigger of triggers) bodyLines.push(`- “${trigger}”`)
  } else {
    bodyLines.push("- （尚未填写触发例句）")
  }

  bodyLines.push(
    "",
    "## 输入",
    input || "用户提供的原始内容或问题描述。",
    "",
    "## 执行步骤",
    steps || fallbackSteps(),
    "",
    "## 禁止事项",
    constraints || defaultConstraints()
  )

  if (references.length > 0) {
    bodyLines.push("", "## 参考资料", "执行任务前先阅读以下资料：")
    for (const file of references) {
      bodyLines.push(`- ${markdownLink("references", file.name)}`)
    }
  }

  if (scripts.length > 0) {
    bodyLines.push("", "## 附带脚本", "需要时运行或参考以下脚本：")
    for (const file of scripts) {
      bodyLines.push(`- ${markdownLink("scripts", file.name)}`)
    }
  }

  const body = bodyLines.join("\n").trimEnd()
  const frontmatter = [
    "---",
    `name: ${name}`,
    `description: ${JSON.stringify(description)}`,
    "---",
  ].join("\n")
  const markdown = `${frontmatter}\n\n${body}\n`

  return {
    name,
    description,
    descriptionChars: charCount(description),
    markdown,
    bodyLines: body.split("\n").length,
  }
}

export function charCount(text: string): number {
  return Array.from(text).length
}

/* ── 附件自动归类 ── */

const SCRIPT_EXTENSIONS = new Set([
  "sh",
  "bash",
  "zsh",
  "fish",
  "py",
  "js",
  "mjs",
  "cjs",
  "ts",
  "tsx",
  "jsx",
  "rb",
  "pl",
  "php",
  "ps1",
  "bat",
  "cmd",
  "go",
  "rs",
  "java",
  "lua",
  "sql",
])

export function classifyAttachment(fileName: string, mimeType = ""): AttachmentCategory {
  const ext = fileName.includes(".")
    ? fileName.slice(fileName.lastIndexOf(".") + 1).toLowerCase()
    : ""
  if (SCRIPT_EXTENSIONS.has(ext)) return "scripts"
  if (
    mimeType === "application/x-sh" ||
    mimeType === "application/x-python-code" ||
    mimeType === "text/x-python" ||
    mimeType === "text/x-shellscript"
  ) {
    return "scripts"
  }
  return "references"
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B"
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/* ── 实时体检 ── */

export type HealthStatus = "pass" | "warn" | "fail"

export interface HealthCheck {
  id: string
  label: string
  status: HealthStatus
  detail: string
  /** 具体改法提示（通过时不显示）。 */
  hint?: string
  points: number
  maxPoints: number
}

export interface HealthReport {
  score: number
  /** 状态良好 / 基本可用 / 需要打磨 / 刚刚起步 */
  levelKey: "great" | "ok" | "needs-work" | "empty"
  levelLabel: string
  checks: HealthCheck[]
  passCount: number
  warnCount: number
  failCount: number
  broadTriggers: string[]
}

const GENERIC_TRIGGER_PATTERN =
  /^(请|麻烦|帮我|帮忙|给我|我想|我要|能不能|可以)?(写|做|改|整理|处理|看看|看一下|弄|搞|分析|总结|生成|优化|润色|修改)(一下|下|一个|一篇|一点|点|一些)?(东西|内容|文字|文档|文件|材料|工作|事情|任务|文章|资料)?[。.!！?？~～]*$/u

const VAGUE_TRIGGERS = new Set([
  "帮我",
  "帮忙",
  "帮个忙",
  "处理一下",
  "整理一下",
  "写点东西",
  "写东西",
  "随便",
  "你看着办",
  "看看",
  "干活",
  "弄一下",
  "做一下",
  "帮我看看",
  "帮我整理",
  "帮我处理",
  "帮我写",
])

/** 找出过于宽泛的触发例句：只说了泛泛的动作，没有具体对象和场景。 */
export function findBroadTriggers(triggers: string[]): string[] {
  return triggers.filter((raw) => {
    const text = raw.replace(/\s+/g, "").toLowerCase()
    if (!text) return false
    if (VAGUE_TRIGGERS.has(text)) return true
    return GENERIC_TRIGGER_PATTERN.test(text)
  })
}

export function evaluateHealth(draft: SkillDraft): HealthReport {
  const checks: HealthCheck[] = []
  const rawName = draft.name.trim()
  const name = sanitizeSkillName(rawName)
  const nameAllowed = isAllowedNameInput(rawName)

  /* 1. 技能名称（15 分） */
  if (!rawName) {
    checks.push({
      id: "name",
      label: "技能名称",
      status: "fail",
      detail: "还没有填写技能名称",
      hint: "用英文小写 + 连字符起名，例如 weekly-report-helper（输入时大小写和空格会自动转换）。",
      points: 0,
      maxPoints: 15,
    })
  } else if (!nameAllowed) {
    checks.push({
      id: "name",
      label: "技能名称",
      status: "fail",
      detail: "名称里有中文或特殊字符，无法生成有效的英文文件夹名",
      hint: "改成小写英文字母、数字和连字符，例如 weekly-report-helper；中文可以写在「一句话概括」里。",
      points: 0,
      maxPoints: 15,
    })
  } else if (rawName.length > 64) {
    checks.push({
      id: "name",
      label: "技能名称",
      status: "fail",
      detail: `名称有 ${rawName.length} 个字符，超过 64 字符上限（会被截断为 ${name}）`,
      hint: "把名称缩短到 64 个字符以内，保留最能说明用途的 2~4 个英文单词。",
      points: 0,
      maxPoints: 15,
    })
  } else {
    const normalizedNote = rawName !== name ? `（会自动规范为 ${name}）` : ""
    checks.push({
      id: "name",
      label: "技能名称",
      status: "pass",
      detail: `将生成文件夹 ${name}/${normalizedNote}`,
      points: 15,
      maxPoints: 15,
    })
  }

  /* 2. 一句话概括（10 分） */
  const summary = draft.summary.trim()
  if (!summary) {
    checks.push({
      id: "summary",
      label: "一句话功能概括",
      status: "fail",
      detail: "还没有写一句话功能概括",
      hint: "用一句大白话写清「处理什么对象 + 产出什么」，例如：把零散的工作记录整理成结构化周报。",
      points: 0,
      maxPoints: 10,
    })
  } else if (charCount(summary) < 6) {
    checks.push({
      id: "summary",
      label: "一句话功能概括",
      status: "warn",
      detail: `概括太短（${charCount(summary)} 个字），AI 可能判断不准它能做什么`,
      hint: "补充对象和产出，例如把「写周报」改成「把本周工作记录整理成结构化周报」。",
      points: 5,
      maxPoints: 10,
    })
  } else {
    checks.push({
      id: "summary",
      label: "一句话功能概括",
      status: "pass",
      detail: "功能概括清晰，AI 能读懂这个技能是做什么的",
      points: 10,
      maxPoints: 10,
    })
  }

  /* 3. 触发例句数量（15 分） */
  const triggers = draft.triggers.map((trigger) => trigger.trim())
  const filledTriggers = triggers.filter(Boolean)
  if (filledTriggers.length === 0) {
    checks.push({
      id: "triggers-count",
      label: "触发例句数量",
      status: "fail",
      detail: "还没有触发例句，AI 不知道什么时候该唤醒这个技能",
      hint: "写出 2~3 句用户平时真的会说的话，例如“帮我把这周的工作整理成周报”。",
      points: 0,
      maxPoints: 15,
    })
  } else if (filledTriggers.length === 1) {
    checks.push({
      id: "triggers-count",
      label: "触发例句数量",
      status: "warn",
      detail: "只有 1 条触发例句，换个说法就可能漏触发",
      hint: "再补 1~2 句不同说法的例句，覆盖口语化表达和常见同义词。",
      points: 7,
      maxPoints: 15,
    })
  } else {
    checks.push({
      id: "triggers-count",
      label: "触发例句数量",
      status: "pass",
      detail: `已有 ${filledTriggers.length} 条触发例句，覆盖了不同说法`,
      points: 15,
      maxPoints: 15,
    })
  }

  /* 4. 触发例句是否具体（10 分） */
  const broadTriggers = findBroadTriggers(filledTriggers)
  if (filledTriggers.length === 0) {
    checks.push({
      id: "triggers-specific",
      label: "触发词是否宽泛",
      status: "fail",
      detail: "暂无触发例句可检查",
      hint: "先填写触发例句，再检查句子是否具体。",
      points: 0,
      maxPoints: 10,
    })
  } else if (broadTriggers.length > 0) {
    checks.push({
      id: "triggers-specific",
      label: "触发词是否宽泛",
      status: "warn",
      detail: `触发句过于宽泛：${broadTriggers.map((item) => `“${item}”`).join("、")}`,
      hint: "在句子里加上具体对象和产出，例如把“帮我写一下”改成“把本周工作记录整理成周报”。",
      points: 0,
      maxPoints: 10,
    })
  } else {
    checks.push({
      id: "triggers-specific",
      label: "触发词是否宽泛",
      status: "pass",
      detail: "触发句都有具体对象和场景，不容易误触发或漏触发",
      points: 10,
      maxPoints: 10,
    })
  }

  /* 5. description 长度（15 分） */
  const generated = buildSkillMarkdown(draft)
  const descChars = generated.descriptionChars
  if (!summary && filledTriggers.length === 0) {
    checks.push({
      id: "description-length",
      label: "description 长度（上限 1024 字符）",
      status: "fail",
      detail: "还没有可用的 description 内容（目前只是占位文字）",
      hint: "先填写一句话概括，再补 2~3 条触发例句，系统会自动拼出 description。",
      points: 0,
      maxPoints: 15,
    })
  } else if (descChars > DESCRIPTION_LIMIT) {
    checks.push({
      id: "description-length",
      label: "description 长度（上限 1024 字符）",
      status: "fail",
      detail: `当前 ${descChars} 字符，超过上限 ${descChars - DESCRIPTION_LIMIT} 字符`,
      hint: "删掉最弱的触发句，或把一句话概括压缩到 40 字以内；细节说明移到正文和 references/ 里。",
      points: 0,
      maxPoints: 15,
    })
  } else if (descChars > 900) {
    checks.push({
      id: "description-length",
      label: "description 长度（上限 1024 字符）",
      status: "warn",
      detail: `当前 ${descChars} / 1024 字符，接近上限`,
      hint: "建议控制在 800 字符以内留出余量，把补充说明写进正文而不是 description。",
      points: 10,
      maxPoints: 15,
    })
  } else {
    checks.push({
      id: "description-length",
      label: "description 长度（上限 1024 字符）",
      status: "pass",
      detail: `当前 ${descChars} / 1024 字符，长度合规`,
      points: 15,
      maxPoints: 15,
    })
  }

  /* 6. 正文行数（10 分） */
  const bodyLines = generated.bodyLines
  const hasBodyContent = Boolean(
    summary || filledTriggers.length > 0 || draft.input.trim() || draft.steps.trim() || draft.constraints.trim()
  )
  if (!hasBodyContent) {
    checks.push({
      id: "body-lines",
      label: "正文行数（上限 500 行）",
      status: "fail",
      detail: "正文还没有实际内容（目前只有自动生成的空框架）",
      hint: "填写执行步骤、输入说明和禁止事项后，正文才会真正可用。",
      points: 0,
      maxPoints: 10,
    })
  } else if (bodyLines > BODY_LINE_LIMIT) {
    checks.push({
      id: "body-lines",
      label: "正文行数（上限 500 行）",
      status: "fail",
      detail: `当前正文 ${bodyLines} 行，超过上限 ${bodyLines - BODY_LINE_LIMIT} 行`,
      hint: "把大段说明拆到 references/ 里的文档，正文只保留执行步骤和一句引用说明，可大幅缩短行数。",
      points: 0,
      maxPoints: 10,
    })
  } else if (bodyLines > 450) {
    checks.push({
      id: "body-lines",
      label: "正文行数（上限 500 行）",
      status: "warn",
      detail: `当前正文 ${bodyLines} / 500 行，接近上限`,
      hint: "建议把参考细节移到 references/，正文保持精简。",
      points: 7,
      maxPoints: 10,
    })
  } else {
    checks.push({
      id: "body-lines",
      label: "正文行数（上限 500 行）",
      status: "pass",
      detail: `当前正文 ${bodyLines} / 500 行，长度合规`,
      points: 10,
      maxPoints: 10,
    })
  }

  /* 7. 执行步骤（15 分） */
  const steps = draft.steps.trim()
  if (!steps) {
    checks.push({
      id: "steps",
      label: "执行步骤",
      status: "fail",
      detail: "还没有写执行步骤",
      hint: "按 1. 2. 3. 分条写清楚每一步做什么，例如“1. 提取零散事项 2. 按模块归类 3. 输出周报”。",
      points: 0,
      maxPoints: 15,
    })
  } else if (charCount(steps) < 15) {
    checks.push({
      id: "steps",
      label: "执行步骤",
      status: "warn",
      detail: "执行步骤太简略，AI 可能自由发挥",
      hint: "至少写 3 步，每步包含动作和产出；按“1. … 2. … 3. …”分行写更清晰。",
      points: 7,
      maxPoints: 15,
    })
  } else {
    checks.push({
      id: "steps",
      label: "执行步骤",
      status: "pass",
      detail: `执行步骤已填写（${charCount(steps)} 字）`,
      points: 15,
      maxPoints: 15,
    })
  }

  /* 8. 输入说明（5 分） */
  if (!draft.input.trim()) {
    checks.push({
      id: "input",
      label: "输入说明",
      status: "fail",
      detail: "还没有说明用户会提供什么输入",
      hint: "写清楚用户会给什么，例如“用户口述的本周工作流水账或聊天记录”。",
      points: 0,
      maxPoints: 5,
    })
  } else {
    checks.push({
      id: "input",
      label: "输入说明",
      status: "pass",
      detail: "已说明用户需要提供什么输入",
      points: 5,
      maxPoints: 5,
    })
  }

  /* 9. 禁止事项（5 分） */
  if (!draft.constraints.trim()) {
    checks.push({
      id: "constraints",
      label: "禁止事项",
      status: "fail",
      detail: "还没有写绝对不能做的事",
      hint: "写下防止 AI 瞎编的底线，例如“不要编造用户没提到的数据；信息不足先追问”。",
      points: 0,
      maxPoints: 5,
    })
  } else {
    checks.push({
      id: "constraints",
      label: "禁止事项",
      status: "pass",
      detail: "已写明禁止事项与底线",
      points: 5,
      maxPoints: 5,
    })
  }

  const score = checks.reduce((sum, check) => sum + check.points, 0)
  const passCount = checks.filter((check) => check.status === "pass").length
  const warnCount = checks.filter((check) => check.status === "warn").length
  const failCount = checks.filter((check) => check.status === "fail").length

  let levelKey: HealthReport["levelKey"] = "empty"
  let levelLabel = "刚刚起步"
  if (score >= 85) {
    levelKey = "great"
    levelLabel = "状态很好"
  } else if (score >= 60) {
    levelKey = "ok"
    levelLabel = "基本可用"
  } else if (score >= 30) {
    levelKey = "needs-work"
    levelLabel = "需要打磨"
  }

  return {
    score,
    levelKey,
    levelLabel,
    checks,
    passCount,
    warnCount,
    failCount,
    broadTriggers,
  }
}

/* ── 草稿本地存储 ── */

export const DRAFT_STORAGE_KEY = "innate-daily:skill-builder:draft:v1"

type StoredAttachment = Omit<SkillAttachment, "file">

interface StoredDraft extends Omit<SkillDraft, "attachments"> {
  attachments: StoredAttachment[]
}

export function serializeDraft(draft: SkillDraft): string {
  const stored: StoredDraft = {
    name: draft.name,
    summary: draft.summary,
    triggers: draft.triggers,
    input: draft.input,
    steps: draft.steps,
    constraints: draft.constraints,
    attachments: draft.attachments.map(({ id, name, size, type, category }) => ({
      id,
      name,
      size,
      type,
      category,
    })),
  }
  return JSON.stringify(stored)
}

export function parseStoredDraft(text: string): SkillDraft {
  const empty = createEmptyDraft()
  try {
    const parsed = JSON.parse(text) as Partial<StoredDraft>
    const triggers = Array.isArray(parsed.triggers) ? parsed.triggers : []
    const attachmentList = Array.isArray(parsed.attachments) ? parsed.attachments : []
    const attachments: SkillAttachment[] = []
    for (const item of attachmentList) {
      if (!item || typeof item.name !== "string" || !item.name.trim()) continue
      attachments.push({
        id: typeof item.id === "string" && item.id ? item.id : `restored-${attachments.length}`,
        name: cleanFileName(item.name),
        size: typeof item.size === "number" && item.size >= 0 ? item.size : 0,
        type: typeof item.type === "string" ? item.type : "",
        category: item.category === "scripts" ? "scripts" : "references",
      })
    }
    return {
      name: typeof parsed.name === "string" ? parsed.name : empty.name,
      summary: typeof parsed.summary === "string" ? parsed.summary : empty.summary,
      triggers: [
        typeof triggers[0] === "string" ? triggers[0] : "",
        typeof triggers[1] === "string" ? triggers[1] : "",
        typeof triggers[2] === "string" ? triggers[2] : "",
      ],
      input: typeof parsed.input === "string" ? parsed.input : empty.input,
      steps: typeof parsed.steps === "string" ? parsed.steps : empty.steps,
      constraints: typeof parsed.constraints === "string" ? parsed.constraints : empty.constraints,
      attachments,
    }
  } catch {
    return empty
  }
}

export function loadDraft(): SkillDraft {
  if (typeof window === "undefined") return createEmptyDraft()
  try {
    const text = window.localStorage.getItem(DRAFT_STORAGE_KEY)
    if (!text) return createEmptyDraft()
    return parseStoredDraft(text)
  } catch {
    return createEmptyDraft()
  }
}

export function saveDraft(draft: SkillDraft): boolean {
  if (typeof window === "undefined") return false
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, serializeDraft(draft))
    return true
  } catch {
    return false
  }
}
