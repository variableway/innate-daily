---
title: Idea Inbox 到成品输出的流水线参考站点调研
slug: idea-to-output-pipeline
date: 2026-12-15
author: Innate Team
category: research
tags: [research, idea-inbox, pipeline, information-architecture, landing-page, issue-17]
status: published
excerpt: 调研 Tana、Heptabase、Capacities、Reflect、Obsidian Publish/数字花园、Backlog.md、Napkin、PARA 等真实产品的 idea 捕获→行动→成品流水线与首屏结构，为 issue #17 的四段式 Idea Management（Inbox→Action→Output→Input/Output）提供可借鉴模式。
---

# Idea Inbox 到成品输出的流水线参考站点调研

> 对应 [issue #17](https://github.com/variableway/innate-daily/issues/17)。

## 结论速览

| 问题 | 答案 |
| --- | --- |
| 真实产品的「Inbox」长什么样？ | Tana 用 Daily notes 每日页面 + 任务四态之一的 `inbox`；Capacities/Reflect 首屏直接写「Start with today's note」——Inbox 就是今日页，不是一个空表单 |
| Idea 怎么变成 Action？ | Tana Outliner 用 supertag 给节点加类型/字段，用 Search node（实时查询）把散落节点汇成「待处理视图」；Backlog.md 用「idea 拆成带验收标准的任务」三道审查关（spec→plan→code） |
| Action 怎么变成 Output？ | Tana（meeting 版）的提案/动作机制：产出物先以 proposal 形式待审，accept 后才写入 GitHub/Linear/Slack——「输出=过审的提案」；Backlog.md 的完成任务留在 git 里成为永久记录 |
| Input→Output 端到端如何呈现？ | Napkin.ai 把流水线直接画在首屏：粘贴文本→生成→打磨→导出 PPT/PDF/PNG/SVG 四步编号；Heptabase 首屏按「Whiteboards 拆卡片→数据库结构化→AI 对话」分段演示 |
| 数字花园如何展示未完成→完成？ | Maggie Appleton 站点给每篇标注种植/养护时间（Planted / Last tended）与成熟度（Notes 半成品 vs Essays 成品），六原则之一就是「Continuous Growth：没有最终版」 |
| Landing 首屏的通用公式？ | 问题共鸣句 → 流水线/方法可视化（编号步骤或对象计数器）→ CTA（Get started / Free）；Capacities 用「Notes everywhere. Ideas nowhere.」开场，Heptabase 用「AI gives you answers. Heptabase builds your worldview.」 |
| Markdown 静态站最该抄什么？ | Backlog.md 的「每个任务=一个带 YAML frontmatter 的 .md 文件 + 可导出只读静态站」与 Tana Publish 的「任意节点一键变只读网页」——正好对应本站 docs/ markdown 即流水线载体 |
| 哪些做法要避免？ | 依赖实时数据库的 supertag/双向同步视图、会议机器人/提案审批等 SaaS 基础设施、按安装量/热度排行——静态个人站无数据源与后端，硬做即空壳 |

## 摘要

- **Inbox 的主流形态是「今日页」而非独立收件箱**：Tana Outliner 的 Daily notes（每个 day node 一页）、Reflect 首屏三件套之一「Daily notes — Start with today's note」、Capacities 的 daily notes 都把捕获入口绑定在日期上；Tana（meeting 版）则把任务状态直接定义为 `inbox / in progress / completed / later` 四态之一。捕获零摩擦 + 状态化，是 inbox 的共同解法。
- **Idea→Action 的关键是「给想法加结构」而不是移动文件夹**：Tana Outliner 的 supertag 给节点挂字段模板（text/date/options…），同 supertag 的节点自动成集合，可 search/filter/table 视图化（outliner.tana.inc/learn/features/supertags.md）；Capacities 同理——「everything is an object，每个 type 有自己的 properties」。结构在捕获后追加，不阻塞捕获。
- **Action→Output 的可靠机制是「审查点 + 只读发布」**：Backlog.md 把 idea 拆成带 acceptance criteria 的任务，设三道人工审查关（review the spec / plan / code），完成后任务文件留在 git；Tana 的 proposal 机制同构——AI 产出先 diff 待审，accept 后才落到外部工具。个人站的对应物是 draft→published 状态位 + 只读渲染。
- **端到端流水线可以直接画在 Landing 首屏**：Napkin.ai 用「1 粘贴文本 → 2 生成 → 3 打磨 → 4 导出」四步编号 + use case 侧栏（Presentations/Blog/Social Media/Docs）；Tana meeting 版首屏按 How It Works 1–6 编号。四段式管线（Inbox→Action→Output→I/O）完全可以用同样的编号叙事呈现。
- **成品与半成品要视觉分级**：Maggie Appleton 的数字花园把内容分为 Notes（"Loose notes on things I don't entirely understand yet"）与 Essays（"refined, edited, won't significantly change"），并给每篇标注 Planted/Last tended 时间——这正是 Inbox/Action/Output 三段在展示层的映射。
- **组织原则取 PARA 的「organize by actionability」**：Tiago Forte 明确反对按学科/主题归档，主张按「当前承诺的 projects and goals」归档（fortelabs.com/blog/para/）——对应 issue #17 应按流水线阶段（inbox/action/output）而非内容主题划分站点区域。
- **Markdown 是天然的流水线载体**：Backlog.md 证明「每个任务 = 一个 YAML frontmatter 的 .md 文件」足以驱动看板、审查与静态发布（`backlog browser export public/backlog` → GitHub Pages）；Reflect 也以「local Markdown files」为核心卖点。本站 docs/ 已具备同等条件，缺的只是阶段 frontmatter 与对应视图。
- **发布层有现成范式**：Tana Publish 把任意节点变成只读公网页（Article View 排版阅读页）；Obsidian Publish 明确以「publish your wiki, knowledge base, documentation, or digital garden」为卖点，带 hover preview、backlinks、graph view。静态站等价物就是本站现有 Landing/写作/Collections 分区。

## 案例

### 1. Tana Outliner（outliner.tana.inc）

- **定位**：知识管理无限大纲工具，supertags + views + AI。注意：tana.inc 主站已改为会议 agent 平台，supertag 产品迁至 outliner.tana.inc，两者是不同产品。
- **IA/导航结构**：左侧 sidebar 含 daily notes、search、supertags、AI chat 入口 + 用户 pin 的节点与 workspaces；每 workspace 有独立 home page、daily notes、schema。无文件夹层级——「zoom into any bullet point and it becomes a full page. There are no separate documents or files.」
- **idea→output 机制**：捕获进 day node（Daily notes 即 inbox）→ supertag 给节点加类型与字段（fields: text/date/number/URL/options）→ Search node 实时查询把散落节点汇成集合视图（outline/document/table/cards/calendar/kanban 等）→ **Tana Publish**：任意节点一键发布为公网只读页，可选 Tana Outliner View（交互版）或 Article View（排版阅读页），支持密码保护；节点/工作区可导出 markdown 或 JSON。
- **landing 首屏呈现**：docs 站首屏即产品能力地图（Features/Guides/Help 三栏），每个 feature 一句话 + 关键词别名；教程区按 use case 组织（"From product idea to an impeccable PRD in minutes" 等因果句标题）。

### 2. Tana（tana.inc，会议 agent 版）

- **定位**：agentic meeting platform——「Bring your own Claude or ChatGPT into the meeting… the work gets done while you talk」。
- **IA/导航结构**：flat sidebar：**Search / Home / Calendar / Work / Spaces**；Home 是按天时间线（Up next / Past meetings / cards）；**Work 是「waiting on you」收件箱**：待审草稿、mentions、assignments，行上带计数。
- **idea→output 机制**：会议对话中 AI 听出 tasks/decisions/bugs → 生成 **proposal**（create/update/delete，diff 视图逐条 accept 或 accept all）→ accept 后作为 **Action** 写入 GitHub/Slack/Linear/Jira/HubSpot 并回报 run status。任务四态：`inbox, in progress, completed, later`。「An outcome is finished work」——output 被定义为已过审、已落到外部工具的产物。
- **landing 首屏呈现**：首屏 = 一句话定位 + 「What Tana Is / What Tana Is Not」对照表 + How It Works 六步编号 + Competitive Comparisons 表格——用「不是什么」清场，用编号步骤讲流水线。

### 3. Heptabase（heptabase.com）

- **定位**：「An intelligent visual knowledge base for anyone who wants to understand and create knowledge, not just collect it.」
- **IA/导航结构**：顶栏 **Resources / Download / Pricing / Log in / Get started**；页脚 Product（Changelog/Roadmap/Wiki/Pricing）/ Resources / Company。站内以 Whiteboards、Databases、Daily journals、Web Clipper 为四大工作面。
- **idea→output 机制**：源材料（PDFs/Web pages/YouTube/Podcasts/Readwise/Zotero）→ **Whiteboards**：「Break any source into cards, by hand or with AI, then read deeper through every citation」→ nested Databases（nested tags + properties）给结构 → 双向链接与 daily journal 承接日常 → MCP/CLI（api.heptabase.com/mcp，65 tools）+ Claude Code/ChatGPT/Grok Bot 接入做再加工。
- **landing 首屏呈现**：hero「AI gives you answers. Heptabase builds your worldview.」；其下按能力分段各配一句动词标题（Deeply understand your sources with Whiteboards / Forge your worldview with nested Databases）；再往下是「Explore what people are making」成品画廊（Reading Notes、How to Start a Startup 等具体产出示例）——首屏叙事 = 输入→结构→别人的作品。

### 4. Capacities（capacities.io）

- **定位**：「A studio for your mind」对象化笔记，反文件夹。
- **IA/导航结构**：顶栏 **Product / Learn / Use cases / Download / Pricing**，Product 下有 Features、Why Capacities、Compare（Second Brain/GTD/Research 等对照页）、Made for（students/writers/ADHD）——用「对照页 + 人群页」做二级 IA。
- **idea→output 机制**：一切皆 object（person/book/project/meeting/idea），每个 type 带自己的 properties，链接双向；daily notes、tasks、projects 同住一个对象网络。首页直接给对象计数器：`Pages 214 / People 86 / Books 41 / Meetings 132 / Projects 12`——用数据可视化「知识资产存量」。
- **landing 首屏呈现**：问题共鸣开场「Your best thinking keeps slipping away… **Notes everywhere. Ideas nowhere.**」→ Files vs Objects 对比图（`final_v2_FINAL.docx` 深路径 vs 平铺对象）→ Trusted by 50,000+ → CTA「Start Free」。经典「痛点→方法→证据→CTA」四段。

### 5. Reflect（reflect.app）

- **定位**：「Think better with Reflect」开源属性的日记式笔记，daily notes + backlinks + 本地 Markdown。
- **IA/导航结构**：顶栏极简：**Product / Pricing / Company / Blog / Changelog / GitHub** + Download for Mac。没有复杂分区——单页产品叙事。
- **idea→output 机制**：捕获三入口（Chrome extension 网页剪藏、audio memos 录音、iOS 随时记录）→ Daily notes 起步（"Start with today's note"）→ backlinks 组织成图（"second brain that you can reference anytime"）→ 本地 Markdown 文件夹由用户自选（数据可带走）→ 可选 AI（自带 API key）做转写/问答/行动项提取。output 侧强调「local files」而非发布。
- **landing 首屏呈现**：hero 一句话 + 六格特性网格（Networked notes / iOS app / Local files / Daily notes / Open source / Instant capture），每格两行短句；下方 Wall of love 社会证明。轻量产品的标准首屏。

### 6. 数字花园发布层：Obsidian Publish + Maggie Appleton

- **定位**：Obsidian Publish——「Give your knowledge a home on the web. The easiest way to publish your wiki, knowledge base, documentation, or digital garden.」（$8/月年付）；Maggie Appleton 的 garden-history 是该范式的权威阐述。
- **IA/导航结构**：Publish 功能清单：hover previews、graph view、stacked pages、backlinks、Markdown 编辑、密码保护、custom domain。Maggie 本站导航：**The Garden / Essays / Notes / Patterns / Smidgeons / Talks / Podcasts / Library / Antilibrary / Now / About**——Notes 是半成品区，Essays 是成品区，Now 是当前焦点页。
- **idea→output 机制**：六原则（原文标题）：1. Topography over Timelines（按主题关联而非时间流，"Many entry points but no prescribed pathways"）2. Continuous Growth（没有最终版）3. Imperfection & Learning in Public（seedling 先发布再养护）4. Playful, Personal, and Experimental 5. Intercropping & Content Diversity 6. Independent Ownership。每篇标注成熟度与养护时间：`Planted over 6 years ago / Last tended over 5 years ago`。
- **landing 首屏呈现**：花园首页 = 精选内容索引 + 每条一句导语，不按时间倒序；博客首页仍是 reverse chronological，花园刻意打破这一点——issue #17 的 Landing 若呈现流水线，应按阶段/主题索引而非「最新在前」。

### 7. Backlog.md（github.com/MrLesk/Backlog.md）

- **定位**：「Markdown-native Task Manager & Kanban visualizer for any Git repository」——「AI agents write the code. You review the tasks」。
- **IA/导航结构**：数据全在仓库 `backlog/` 文件夹：每个 task/doc/decision 是一个带 YAML frontmatter 的 `.md`；Web UI 侧栏含 **Waiting for you inbox**（agent 提问 + 待审决策）、Kanban Board & List、Flow（依赖步骤）、Ready filter、Docs & Decisions 九个 tab。
- **idea→output 机制**：Describe your idea → agent 拆成带 acceptance criteria 的任务（**审查关 #1 review the spec**）→ 写 implementation plan（**#2 review the plan**）→ 实现（**#3 review the code**，one task = one PR）→ Done → `backlog task archive` 下板但保留 ID/依赖/只读记录——「completed tasks remain in Git as a permanent record of what was attempted and why」。**发布**：`backlog browser export public/backlog --tasks --docs --decisions` 导出只读快照丢给 GitHub Pages——与本站 Vite 静态部署完全同构。
- **landing 首屏呈现**：README 即 landing：logo + 一句话定位 + 三道审查关编号列表 + demo GIF + 安装命令；流程先于功能清单。

### 8. Napkin.ai（napkin.ai）

- **定位**：「Get visuals from your text」——把文本转成可交付视觉产物的转换器。
- **IA/导航结构**：顶栏 **Product**（Slides Beta / Visuals / Mind Maps / Flowcharts / Data Charts / API）/ Pricing / Blog / About us / Get Napkin Free；Product 二级菜单即五种输出形态。
- **idea→output 机制**：首屏 How it works 四步：**1 Importing or Pasting your text → 2 Click to generate visuals → 3 Polish it up（改色/拆解/重塑）→ 4 Take it anywhere（Export .ppt/.png/.pdf/.svg）**；use case 侧栏按去向分：Presentations / Blog / Social Media / Docs——输入是一种，输出按投放渠道分发。
- **landing 首屏呈现**：编号步骤直接当首屏主体，每步一句动词标题 + 一句解释 + 配图；「Get Napkin Free」CTA 出现三次。四段流水线首屏的最干净范本。

### 9. PARA / Building a Second Brain（fortelabs.com、buildingasecondbrain.com）

- **定位**：Tiago Forte 的组织方法论（PARA）与课程站（BASB），非软件产品。
- **IA/导航结构**：PARA 四顶层文件夹：**Projects / Areas / Resources / Archives**；BASB 站导航：App / Books / The Para method / Courses / Resources / Blog / YouTube / Podcast / Community。
- **idea→output 机制**：核心箴言「**organize by actionability**」——反对按学科/主题归档（"categorize your documents according to incredibly broad subjects… This makes zero sense"），主张按当前 projects and goals 归档，「That way you'll know exactly where to put everything, and exactly where to find everything」；并强调系统必须简单到「give you time, not take time」。BASB 首屏把价值锚定在 output：学过的知识要「package it up and make it accessible for our future self」，以便「giving a big presentation, launching a new product… take the most effective action」。
- **landing 首屏呈现**：BASB = 大标题方法承诺 + Quickstart Guide 邮件 CTA + 信息过载痛点长文 + 「Who is behind」个人背书；课程站的标准漏斗首屏。

### 10. IdeaFlow（ideaflow.co）

- **定位**：仅能验证 meta 信息（SPA 站点，正文 JS 渲染未能抓取）：「Turn Self-Knowledge Into Funded Companies — The startup idea builder for curious, ambitious people. Turn your strengths and frustrations into fundable, testable, launchable companies.」
- **可借鉴点（仅据 meta）**：把「想法」进一步推到「可测试/可发布的公司」，即 idea→output 的商业化终点命名法；首屏标题用「Self-Knowledge → Funded Companies」的输入输出对照句式。**未验证其内部 IA，本报告不对其页面结构作任何断言。**

## 可借鉴模式

1. **今日页即 Inbox**（Tana Outliner Daily notes、Reflect "Start with today's note"、Capacities daily notes）：捕获入口绑定日期、零导航成本。适配本项目：docs/ideas/ 下按日落盘的收件笔记，Landing 给「今日 Inbox」一个直达卡片。
2. **状态位四段流水线**（Tana 任务 `inbox/in progress/completed/later` + Backlog.md Ready/Done/archive）：用 frontmatter `stage: inbox|action|output` 表示四段，一个字段驱动所有视图。适配：静态站零后端，md frontmatter 就是状态机。
3. **结构在捕获后追加**（supertag 字段、Capacities type properties）：inbox 里只有标题+一句话，进入 action 段才补字段。适配：避免捕获表单化，防止写站点变成填表站。
4. **实时查询 = 跨阶段视图**（Tana Search node、Backlog.md Ready filter/Flow）：同一份 md 按条件过滤出「待处理/进行中/已发布」列表。适配：Vite 构建期用 glob + frontmatter 过滤即可实现，天然静态。
5. **只读发布即 Output**（Tana Publish Article View、Backlog.md static export、Obsidian Publish）：成品 = 被导出的只读视图，与草稿同源。适配：本站 Writing/Collections 就是 stage=output 的投影，无需第二套内容系统。
6. **首屏编号步骤讲流水线**（Napkin 1–4、Tana How It Works 1–6、Backlog.md 三审查关）：Landing 首屏直接把 Inbox→Action→Output→I/O 画成编号步骤。适配：issue #17 四段管线的最短呈现路径，比抽象口号可信。
7. **成品/半成品分级 + 养护时间戳**（Maggie Appleton Notes vs Essays、Planted/Last tended）：展示层区分 inbox 草稿与 published 成品，附状态日期。适配：Landing 索引页给每篇一个成熟度标签（seedling/evergreen），与「Continuous Growth」原则自洽。
8. **按 actionability 而非主题分区**（PARA 篇言）：站点区域按流水线阶段划分（Inbox / Actions / Outputs），内容主题只做标签。适配：直接回答 issue #17「按管线重思站点」的组织学依据。
9. **输入一种、输出按渠道分**（Napkin use cases: Presentations/Blog/Social Media/Docs）：同一份 idea 成品可投多个出口。适配：一篇 md 可同时进 Writing（长文）与 Collections（作品墙）两个出口。
10. **「不是什么」清场 + 痛点开场**（Tana What It Is Not 表、Capacities "Notes everywhere. Ideas nowhere."）：首屏先排除误解再讲方法。适配：Landing 可用一句「这不是又一个笔记应用，是展示你产出了什么的站」定位。

## 不适合本项目的做法

- **Tana/Heptabase 的 supertag 实时同步视图与 MCP/CLI 基础设施**：依赖服务端数据库与运行时查询；静态站只能在构建期模拟，不可承诺「实时」。
- **Tana meeting 版的 proposal 审批流与 GitHub/Linear 写入**：面向团队 SaaS 场景，个人站无外部动作出口；可用「draft→publish 人工确认」轻量等价，但不搬 diff 审批 UI。
- **Heptabase 会议机器人、AI Tutor 课程化、65 工具 MCP**：AI 基础设施重，与写作展示站无关。
- **Capacities 的对象计数器（Pages 214…）与 50,000+ 信任条**：需要真实使用数据；个人站数据量小，硬放会是寒酸的个位数。
- **Napkin 的五产品矩阵（Slides/Mind Maps/Flowcharts/Data Charts/API）**：输出形态单一（文章/作品）即可，多形态需要生成管线。
- **Obsidian Publish 的付费托管特性**（custom domain、password、$8/月）：本站自有 Vite 部署，只借其功能清单作 checklist，不迁平台。
- **BASB 的邮件 Quickstart Guide 漏斗与课程销售首屏**：营销基础设施，非内容站需求。
- **Backlog.md 的多仓 workspace、九语言 UI、Groma 架构图**：工程协作规模远超个人写作站。
- **按时间倒序的博客流与按热度的排行榜**：与「topography over timelines」及个人站数据量均冲突；Landing 应按阶段/主题索引。

## 来源

以下 URL 均在本次调研中实际抓取（2026-12-15）。`heptabase.com` 首次抓取超时后改用浏览器 UA 重试成功；`ideaflow.co` 仅取得 SPA HTML shell（仅 meta 可验证）；DuckDuckGo/Wayback/搜索类请求超时未用，故本报告不含搜索引擎摘要类结论：

- https://tana.inc （会议 agent 版首页与 docs）
- https://outliner.tana.inc （supertags/daily notes/views/Tana Publish docs）
- https://heptabase.com/
- https://capacities.io/
- https://reflect.app/
- https://publish.obsidian.md/
- https://maggieappleton.com/garden-history
- https://github.com/MrLesk/Backlog.md （README 全文）
- https://www.napkin.ai/
- https://fortelabs.com/blog/para/
- https://buildingasecondbrain.com/
- https://ideaflow.co/ （仅 meta）
