---
title: "Re-think Daily Site：站点结构重构规划"
slug: rethink-site-refactor-plan
date: 2026-12-15
author: Innate Team
category: research
tags: [research, planning, site-structure, issue-17]
status: published
stage: output
excerpt: "对应 issue #17 的重构规划：基于三路调研（idea→output 流水线、每日计划与记录、Skills 区域与 dogfooding），给出新的站点信息架构、Landing Page 方案、内容目录映射与分阶段落地计划。"
---

# Re-think Daily Site：站点结构重构规划

> 对应 [issue #17](https://github.com/variableway/innate-daily/issues/17)。
> 本文是**规划**，配套三份调研分报告（索引与跨报告结论见
> [00 号总览](../research/00-rethink-site-research-overview.md)）。

## 0. 结论速览

| 问题 | 答案 |
|---|---|
| **issue 要我们做什么** | 按两条流水线（Idea Inbox→Output、每日计划→分享）+ 三个个人分区（Landing / Coding framework / SKILLS）重排站点结构；先调研、后规划 |
| **现状最大的错位** | 站点是「按内容类型组织的画廊」（Collections/Notes/Categories），issue 要的是「按 actionability 组织的流水线」（Inbox→Action→Output + 每日仪式）；两者之间缺 `stage` 状态位、缺 `/daily`、缺 `/skills`、Landing 没有叙事 |
| **新结构一句话** | **同一份 markdown，两个视图（按题 stage / 按天 date），只读投影到两个出口（Writing / Collections）**：Landing 是分区索引 + 四步管线叙事 |
| **Landing Page 怎么改** | 首屏三件套（身份 + current focus + 自用声明）→ 编号 1–4 画出 Inbox→Action→Output→I/O 管线 → 分区索引卡（Daily / Ideas / Skills / Playbook / Writing / Collections，与导航一一对应） |
| **动不动 docs/ 目录** | 动。重建为 6 个第一层分区：`daily / ideas / research / tutorials / use-cases / playbook`；展区机制（目录即展区）保持不变，测试改语义断言 |
| **分几期落地** | 4 期：P0 内容骨架与测试修复 → P1 数据模型（stage/daily/skills 源）→ P2 Landing+导航重写 → P3 `/daily`+`/skills`+`/playbook` 新页面；每期独立可验收 |

## 1. Issue #17 解读

issue 把「Daily Site」拆成两条主线，并要求基于它们重排站点结构：

**A. Idea Management（想法流水线）**

1. idea Inbox —— 想法先进箱
2. Idea to Action —— 想法转成行动
3. Action to Output —— 行动产出作品
4. Input → Output —— 输入端到输出端的通路

**B. Daily Activity Planning and Recorder（每日活动计划与记录）**

1. 规划次日 daily routine
2. 完成当日 daily task
3. Task into Output → 社交媒体分发
4. 一切聚焦「先解决自己的问题，再把它变成给别人的方案」（solve own problem first）

**结构重点（issue 明确点名）**

1. Landing Page
2. 个人分区（Different Areas for Personal）：
   1. Coding base framework（编码基础框架）
   2. SKILLS：Daily SKILL / Coding SKILL（Agent Workflow）/ Different Topics
3. 一切以 solve own problem first 为纲

**交付要求**：对这些主题的站点做调研（research），产出重构规划（refactor planning）——即本文与配套三份分报告。

## 2. 现状审计（as-is）

### 2.1 现有路由与页面

| 路由 | 页面 | 作用 |
|---|---|---|
| `/`、`/landing` | LandingPage | 画廊首页：hero + Collections 展区 + Notes 展区 + Categories chips |
| `/writing` | WritingPage | 笔记列表，筛选（folder/category/tag/query）全落 URL |
| `/writing/$slug`、`/$slug` | WritingDetailPage | 文章详情 |
| `/collections` | CollectionsPage | 作品墙（四维筛选：source/category/tag/featured） |
| `/edit` | EditPage | 站内编辑器（File System Access API 写回本地文件） |

全局悬浮件：顶部居中 `AppSwitcher`（日常 ⇄ Collections 两态）、底部居中
`CategoryMenu`（展区胶囊 + Collections 维度胶囊）。

### 2.2 内容模型

- **文档根唯一：`docs/`**，第一层目录 = 展区（zone）：现为
  `ideas / research / tutorials / use-cases`；`VITE_WRITING_SOURCE` 可收窄构建范围。
- frontmatter：`title/slug/date/category/tags/status/excerpt`，`status` 控制可见性
  （`published` 进正式列表，`draft` 仅写作台可见）。
- **Collections** 是独立数据源 `src/data/collections.json`（作品墙），
  与笔记靠 **tags 交集** 关联（「n 篇相关笔记」）。
- 站点自带 3 个 agent skills（`skills/`：collections / create-repo / deploy），
  只随仓库分发，**站内无任何展示**。

### 2.3 与 issue 目标的错位

| issue 要的 | 现状 | 差距 |
|---|---|---|
| Idea Inbox → Action → Output 流水线 | 只有 `docs/ideas/` 一个静态展区，无 inbox/action 状态，无流转 | 缺**状态与流转**模型（哪怕只是 frontmatter 字段） |
| 每日计划 + 记录（plan → complete → share） | 无 daily 页面；`category: log/weekly` 仅是标签 | 缺**日历/日记式入口**与次日规划视图 |
| Task → Output → 社交媒体 | Collections 只到「作品」，无分发环节 | 缺 output 的**发布/分发层**表达 |
| Landing Page 为重点 | 画廊式：Collections + Notes 展区 + Categories | 首屏没有表达「两条流水线」与 solve-own-problem 主张 |
| Personal Areas：Coding framework / SKILLS 三分 | SKILLS 散在仓库 `skills/`（3 个），站内无展示区；无 coding framework 区 | 缺**三分区**（Daily / Coding+Agent / Topics）的导航与展区 |
| solve own problem first 为纲 | 只在 use-cases 系列文章里隐含 | 首页叙事与分区组织未围绕该主张 |

### 2.4 当前仓库的客观状态（影响排期）

- HEAD（`08c8194 remove all files`）**删光了 `docs/` 内容**，仅留空目录规划；
  `pnpm test` 现有 2 个失败（`content.test.ts` 断言 `markdown-usage`、
  use-cases 等已删除内容）。
- 因此本次重构天然是「**内容 + 结构一起重排**」：新结构定稿后按新分区
  重建内容，测试断言同步改为对新结构的语义断言（不钉死层级）。

## 3. 调研输入（research）

三份分报告的完整结论见
[00 总览](../research/00-rethink-site-research-overview.md)；
此处只列直接驱动本规划的输入。

### 3.1 Idea → Output 流水线（→ 驱动 §4.3、§5.1）

- **状态位即流水线**：Tana `inbox/in progress/completed/later`、Backlog.md
  Ready/Done → 静态站等价物是 frontmatter `stage: inbox|action|output`。
- **今日页即 Inbox**（Tana Daily notes / Reflect "Start with today's note"）：
  捕获绑定日期、零摩擦——与 B 线的每日容器是**同一个东西**。
- **跨阶段视图 = 构建期查询**：Tana Search node / Backlog.md Ready filter
  → glob + 字段过滤，天然静态。
- **只读发布即 Output**（Tana Publish / Backlog.md export / Obsidian Publish）：
  成品是同一份 md 的只读投影，不需要第二套内容系统。
- **首屏编号步骤讲管线**（Napkin 1 粘贴→2 生成→3 打磨→4 导出）：
  四段式 Landing hero 的最干净范本。
- **按 actionability 分区**（PARA「organize by actionability」）：
  站点区域按流水线阶段划分、主题只做标签——本规划的组织学依据。

### 3.2 每日计划与记录（→ 驱动 §4.4、§5.2）

- **仪式挂导航**（Sunsama：Daily rituals = Plan / Shutdown）：
  「计划明日 / 今日收工」应是一等导航入口。
- **两步式计划**：先填「明天最重要的一件事」，再从候选短名单挑选；
  **容量条**（Marvin：已排时长 vs 典型容量）防过度规划——纯前端可算。
- **顺延不追责**（Marvin/Tweek/Sunsama rollover + "Didn't get to" 分栏）：
  即 issue #17 主线 B 的 (2)→(1) 回环。
- **每天一个容器 + prompt 段**（Marvin Day Notes / Five Minute Journal
  早 2 问晚 2 问）：`docs/daily/YYYY-MM-DD.md` 固定小标题，写不出来靠 prompt 兜底。
- **Shutdown = 复盘 + 分享二合一**（Sunsama：「Publish your highlights…
  or keep them as a journal」）：从当日记录勾选 public 条目 →
  渲染成笔记页 / 复制分享文案——Task→Output→社媒的静态落地。
- **回访机制**（Day One 日历热力图 / On This Day）：按日期文件名检索，零后端。

### 3.3 Skills 区域与 solve-own-problem（→ 驱动 §4.2、§4.5、§5.3）

- **SKILLS 三分有外部佐证**：skills.sh 独立 topic "Agent workflow skills"
  （plan/debug/dispatch subagents）+ superpowers 的 Testing/Debugging/
  Collaboration/Meta 分组 → Daily / Coding+Agent Workflow / Topics 三分成立。
- **卡片 = name + 一句话 description**（Anthropic 渐进披露：frontmatter
  摘要第一层、正文第二层）——`/skills` 列表照抄。
- **Coding 框架区 = checklist 总入口 + 按域下钻 + 自用声明**
  （microsoft playbook：「Fixes their playbook if it is broken」）。
- **区域页先 workflow 后清单**（superpowers：7 步流程在前，skill 目录在后）。
- **首屏三件套**（andy current focus + levels.io 事实句 + swyx
  「make the thing you wish you had found」）；
  **因果句标题**（levels.io「I made X because Y」）承载 dogfooding。
- **官方方法论即 dogfooding**：Anthropic「Start with evaluation——先看
  agent 在真实任务的缺口，再增量建 skill」= solve-own-problem 的权威版。

## 4. 目标信息架构（to-be）

### 4.1 新路由总表

| 路由 | 页面 | 状态 | 对应 issue 条目 |
|---|---|---|---|
| `/` | **Landing**：分区索引 + 管线叙事 | 改造 | (1) Landing Page |
| `/daily?date=` | **今日**：plan / done / shutdown 三态 | 新增 | 主线 B (1)(2)(3) |
| `/ideas?stage=` | **想法流水线**：inbox → action → output 三段筛选 | 新增 | 主线 A (1)(2)(3) |
| `/writing` | **Writing**：成品笔记（现有，展区筛选保留） | 保留 | 主线 A (3)(4) |
| `/collections` | **Collections**：作品墙（现有） | 保留 | 主线 A (3) |
| `/skills?area=` | **SKILLS**：Daily / Coding+Agent Workflow / Topics | 新增 | (2.2) |
| `/playbook` | **Coding base framework**：checklist 总入口 + 按域章 | 新增 | (2.1) |
| `/writing/$slug`、`/$slug` | 文章详情 | 保留 | — |
| `/edit` | 站内编辑器 | 保留 | — |

导航改动：顶部 `AppSwitcher`（两态）**替换为全站导航胶囊条**
（Landing / Daily / Ideas / Skills / Playbook / Writing，右侧保留 Collections
入口）；底部 `CategoryMenu` 保留，作为页内维度筛选（展区/阶段/area）。

### 4.2 Landing Page 结构（重点改造）

自上而下四段，全部来自调研范式：

1. **首屏三件套**（andy + levels.io + Microsoft playbook）：
   身份一句话（Innate Notes——先解决自己问题的写作与作品站）+
   current focus 一句 + 自用声明一句（「这里的 skill 与 playbook 都是我
   自己在用、会改的东西」）。
2. **管线叙事**（Napkin 编号步骤范式）：`1 Inbox → 2 Action → 3 Output → 4 I/O`
   四步编号卡，每步一句话 + 直达链接（`/ideas?stage=inbox`、`/ideas?stage=action`、
   `/writing`、`/collections`）——issue 主线 A 直接画在首屏。
3. **分区索引卡**（andy「首页即分区目录」）：Daily / Ideas / Skills /
   Playbook / Writing / Collections 六张卡，与顶部导航胶囊一一对应，
   每张一句副标题 + 计数（计数全部构建期可算，来自真实数据，不写死）。
4. **solve-own-problem 证据区**：因果句标题的精选作品/文章
   （「我做了 X，因为 Y」句式），替代现在的纯 Collections 墙；
   Collections 与 Notes 的完整列表仍各自有入口。

### 4.3 docs/ 目录映射（目录即展区，机制不变）

```
docs/
  daily/          # 新展区：每日容器 YYYY-MM-DD.md（plan/done/rollover/highlight/lesson）
  ideas/          # 想法：stage: inbox | action | output（进 output 只翻 stage，原地不动）
  research/       # 成品：调研报告（stage: output）
  tutorials/      # 成品：教程
  use-cases/      # 成品：用例系列
  playbook/       # 新展区：Coding base framework 章节（checklist + 按域）
```

- 展区机制、`VITE_WRITING_SOURCE`、底部胶囊、Landing 画廊逻辑**全部沿用**；
  新增的只是 `daily`、`playbook` 两个第一层目录。
- `skills/`（仓库根）**不进 docs/**——它是可安装的 Agent skill 包，
  与 `collections.json` 同类：独立数据源，构建期 glob 进站点（见 §5.3）。

### 4.4 每日页面（/daily）信息结构

三态单页（按 URL `?date=` 切换，默认今天）：

| 态 | 内容 | 调研出处 |
|---|---|---|
| **Plan**（未写 plan 段） | 两步式：①「明天最重要的一件事」填空 ② 候选短名单（从 rollover + 常驻任务挑）+ 容量条 | Sunsama Planning、Marvin capacity |
| **Do**（进行中） | 当日任务清单 + 进度条（n of m + 应到标记）+ 每日容器的 done 段 | Marvin Day Progress |
| **Shutdown**（收工） | Worked/Planned 对比、`Didn't get to → 自动归入明日`、亮点可编辑、**「发布为笔记 / 复制分享文案」**二选一 | Sunsama Shutdown |

**三态是只读投影，不是应用**：当前处于哪个态由 `docs/daily/YYYY-MM-DD.md`
的内容推导（如「计划」段还是空的 → Plan 态）；页内不提供可提交的表单，
所有写入统一走 `/edit` 编辑器（File System Access API），页内编辑入口
一律跳 `/edit`。

日历入口：`/daily` 顶部一排日期格（本月有记录的点亮），即 Day One
日历热力图的静态版，数据来自 `docs/daily/*.md` 文件名。

### 4.5 Skills 与 Playbook 页面

- **`/skills?area=`**：三组（Daily / Coding+Agent Workflow / Topics），
  每组页头一句「这类工作是什么」（skills.sh topic 描述句式）；
  卡片 = name + frontmatter description；点开 = SKILL.md 全文渲染
  （复用现有 markdown 管线）。区域页顺序照 superpowers：
  **先 workflow（我平时怎么用这些 skill 的 5–7 步），后清单**。
- **`/playbook`**：一张 Engineering Checklist 总入口（每项勾选状态可用
  markdown checkbox 渲染）+ 按域分章链接（来自 `docs/playbook/` 子目录）；
  页头放「fix your playbook if it is broken」自用声明。

## 5. 数据模型变更

### 5.1 `stage` 字段（主线 A）

```yaml
stage: inbox | action | output   # 可选；缺省按展区推导
```

- 推导规则：`docs/ideas/` 缺省 `inbox`，其余展区缺省 `output`；
  显式声明覆盖缺省。
- `/ideas?stage=` 三段视图 = 构建期 glob + 过滤（`filter-posts.ts` 扩展）；
  `stage: output` 的 ideas 条目同时出现在 `/writing`。
- `status` 与 `stage` 正交：`status` 管可见性（隐私），`stage` 管流转位置。
- **进 output 只翻 `stage`，不迁文件**：idea 成品后在原文件把 `stage`
  翻成 `output`，不做 `git mv` 迁出到其他展区——保住 ideas 区
  「曾经想过的所有事」的沉淀感与既有链接稳定；`/writing` 靠 stage
  过滤天然收录这些条目。

### 5.2 每日容器（主线 B）

`docs/daily/2026-12-15.md`：

```yaml
title: "2026-12-15"
date: 2026-12-15
category: daily
status: draft          # 默认 draft：部署即公开，隐私默认关闸
tags: []
```

正文固定五段（prompt 式小标题，写不出时兜底）：
`## 计划` / `## 完成` / `## 未完成（顺延）` / `## 亮点（可分享）` / `## 教训`。
「分享」= 亮点段中被标为 public 的条目 → 构建期汇成可发布笔记或
分享文案（复制按钮），**不引入任何后端**。

### 5.3 Skills 数据源（(2.2)）

- 单一数据源 = 仓库 `skills/**/SKILL.md`（仓库即站点，不复制第二份）。
- frontmatter 扩展（向后兼容，现有 3 个 skill 不破坏）：

```yaml
name: daily-collections
description: …            # 现有：卡片一句话
area: daily | coding | topics   # 新增：三分区归组，缺省 topics
problem: "起因：它解决了我的哪个真实问题"   # 新增：solve-own-problem 字段
```

- 构建期 `import.meta.glob("../../skills/**/SKILL.md", ?raw)` 打包，
  与 `collections.json` 同模式；正文复用 markdown 渲染器。

### 5.4 不改的部分

路由 hash 模式、`status` 可见性机制、展区（zone）聚合、Collections
tags 交集关联、编辑器写回、`VITE_WRITING_SOURCE` —— 全部保持。

## 6. 分阶段落地计划

| 期 | 内容 | 验收标准 |
|---|---|---|
| **P0 内容骨架** | 按 §4.3 重建 `docs/` 六分区（含最小种子内容：daily 模板 1 篇、playbook checklist 1 篇、ideas 2 篇、重建被删的 research/tutorials/use-cases 或按新结构重写）；`content.test.ts` 改语义断言（不钉死 `markdown-usage` 等旧文件名） | `pnpm lint && pnpm typecheck && pnpm test` 全绿；CI 门禁通过 |
| **P1 数据模型** | `stage` 推导与过滤（`parse-post` / `filter-posts`）；daily 容器解析与日期索引；skills glob 数据源 + frontmatter 扩展 | 单测覆盖：stage 推导、daily 日期检索、skills 三分归组；无 UI 变化 |
| **P2 Landing + 导航** | §4.2 四段式首页；AppSwitcher → 全站导航胶囊条；CategoryMenu 增加 stage/area 维度 | 手工走查：首屏四段齐全，管线四步各直达正确筛选视图；分区卡计数来自 P1 的真实构建期数据，不写死 |
| **P3 新页面** | `/daily` 三态页 + 日历格；`/ideas` 三段流水线视图；`/skills` 三分区页；`/playbook` 总入口页 | 每条 issue 条目（主线 A/B、2.1、2.2）都有可点击的落地页；各新页面有空态文案（冷启动时 daily/ideas 空仓不显破相）；e2e 手工路径走通 |
| **P4 出口打磨**（可选） | Shutdown「发布为笔记/复制分享文案」；Landing 因果句精选区；「一年前的今天」回访块 | Task→Output→分享路径端到端可用 |

依赖关系：P0 → P1 → P2/P3（可并行）→ P4。**P0 是当前阻塞项**
（测试红、内容空）。

## 7. 开放问题

1. **隐私边界**：`/daily` 内容默认 `status: draft`（不上生产列表），
   还是允许按篇发布？静态站「部署即公开」，需要先定默认值。
2. **Skills 归组冲突**：现有 3 个 skill（collections/create-repo/deploy）
   未标 `area`，缺省归 `topics` 还是人工补标？
3. **社媒出口深度**：L0「复制分享文案」是否足够？（L1 = 各平台 intent
   链接，L2 = 真发布——后两者需要外部依赖）
4. **旧内容回迁**：被 `08c8194` 删除的 docs 备份（`docs_backup/`，已
   gitignore）是否按新分区回迁，还是全部重写？
5. **导航形态**：顶部胶囊条 + 底部 CategoryMenu 两层是否过重？
   或合并为单层（P2 时用现有三主题做 A/B 走查再定）。

## 8. 决策记录（2026-12-16）

以下决策已落地，实现与本节为准；与前文冲突处以前文为历史记录。

1. **隐私边界（关闭开放问题 1）——原始笔记私有，只有亮点公开。**
   仓库是公开的，且每次推送 `main` 都会构建并部署到 GitHub Pages，
   而 `status: draft` 只影响列表可见性：全部内容都被 `docs/**` 的 eager glob
   打进 bundle，`getWriting()` 也不按 status 过滤。因此 draft 不等于私密。
   结论：原始 daily 笔记放仓库根 `private/daily/`（已 gitignore，不被任何 glob
   收录，`/edit` 的 `EXCLUDED_DIRS` 也排除它）；只有「亮点」段被提升到
   `docs/daily/YYYY-MM-DD.md`（`status: published` + `stage: output`）。
   `src/test/private-boundary.test.ts` 守住这条边界。
2. **`/daily` 收缩为只读投影。** §4.4 的 Plan/Do/Shutdown 三态、容量条、
   进度条与顺延分栏都发生在私密文件里（状态用 frontmatter `phase` 声明，
   不从正文推断），公开站只渲染被提升的亮点 + 日期条。
3. **`stage` 已实现**：`types.ts` / `parser.ts` / `parse-post.ts`（缺省按展区
   推导：ideas → inbox，其余 → output）/ `filter-posts.ts` / `?stage=`。
   进 output 只翻字段，不迁文件。
4. **P0 已解除**：`pnpm test` 从 76 passed / 2 failed 转为全绿；失败原因是
   文档全是 `status: draft`，以及 `content.test.ts` 钉死了已删除的
   `markdown-usage` / `basic` / `use-cases`。测试已改为语义断言。
5. **`docs` 构建模式补齐**：`bundled-files.docs.ts` 原先只 glob
   tutorials / research / ideas，会让 `daily/` 与 `playbook/` 在
   `pnpm dev:docs` / `build:docs` 下静默消失，现已补上。
6. **待定**：Skills 归组（问题 2）、社媒出口深度（问题 3）、
   旧内容回迁（问题 4）、导航形态（问题 5）仍未决定。

