---
title: Skills 区域组织与「先解决自己的问题」定位调研
slug: skills-areas-and-dogfooding
date: 2026-12-15
author: Innate Team
category: research
tags: [research, skills, dogfooding, landing-page, information-architecture, issue-17]
status: published
excerpt: 调研 Agent Skills 生态、个人知识/框架站点与 dogfooding 首屏表达，为 issue #17 的 Landing Page、Personal 区域划分（Coding 框架 / SKILLS 三分）提供可借鉴模式。
---

# Skills 区域组织与「先解决自己的问题」定位调研

> 对应 [issue #17](https://github.com/variableway/innate-daily/issues/17)。

## 结论速览

| 问题 | 答案 |
| --- | --- |
| Skills 集合如何被浏览？ | skills.sh 用「Skills / Packs / Topics / Official / Audits」五个入口 + 安装量排行榜；Topic 按工作域分组（React、Design、Agent workflows…），一个 topic 就是一类工作的起点 |
| Skills 内部如何分组？ | obra/superpowers 按生命周期阶段分组：Testing / Debugging / Collaboration / Meta，README 先讲 workflow 再列清单 |
| 规则类集合如何分类？ | awesome-cursorrules 按技术域分 13 类（Frontend、Backend、Testing、Security…），每条 = 一句话用途 + 文件链接 |
| Skill 的信息架构原则是什么？ | Anthropic 官方：SKILL.md frontmatter（name/description）是第一层渐进披露，正文第二层，附属文件第三层；「先评估缺口，再增量建 skill」 |
| 个人站 Landing 如何开篇？ | andymatuschak.org 首屏一句话说明「current focus」；levels.io 首屏一句话说明「我一个人 bootstrapped 造了哪些产品」——都是先定位再列内容 |
| 「solve own problem」怎么写？ | swyx：「make the thing you wish you had found」；levels.io 文章标题直接用「I made X because Y」句式——立场写成第一人称事实，不写口号 |
| Coding 框架区放什么？ | microsoft/code-with-engineering-playbook 模式：一张 checklist 总入口 + 按域分章的文档 + 「fix your playbook if it is broken」的自用声明 |
| 本项目最该抄什么？ | 三层结构：首屏「当前焦点 + 自用声明」→ 区域导航（Daily / Coding+Agent Workflow / Topics）→ 每个 skill 卡片一句话「解决什么问题」 |

## 摘要

- Skills 集合的主流浏览方式有三种维度：按**安装量/热度**（skills.sh 排行榜）、按**工作域 Topic**（skills.sh Topics，含独立的 "Agent workflow skills" 域）、按**用途分组**（superpowers 的 Testing/Debugging/Collaboration/Meta）。个人站只需后两种，不需要排行榜。
- Anthropic 官方把 skill 定义为「给新员工的 onboarding guide」，其核心设计原则是 **progressive disclosure（渐进披露）**：frontmatter 摘要 → SKILL.md 正文 → 附属文件。站点展示 skills 时应沿用同一分层：列表页只显示 name + description。
- 官方最佳实践第一条是「Start with evaluation：先观察 agent 在真实任务上的缺口，再增量建 skill」——这正是 issue #17「solve own problem first」在 skill 层面的官方版本：skill 从自己的真实问题里长出来，不是预先设计的目录。
- obra/superpowers 把「方法论」与「skill 清单」绑定：README 先讲 7 步 workflow（brainstorming → plans → TDD → review），再按阶段列 skill。读者先懂流程，再查清单——区域页适合抄这个顺序。
- 个人知识站的区域划分高度一致：**当前焦点（一句话）→ Projects → Working notes/Evergreen → Essays/Letters**（andymatuschak.org、swyx 均如此）。Landing 先说「我现在在做什么」，再给分区入口。
- Dogfooding 首屏的两种可靠写法：① 事实陈述式（levels.io：「I build internet startups by myself… all bootstrapped without funding」）；② 焦点陈述式（andy：「My current focus is an augmented book…」）。都避免抽象口号。
- 「I built this because X」是 indie 圈成熟的标题范式，levels.io 大量使用（"I made Hotelist.com because Airbnb… delete negative reviews"）——每个作品/区域配一句「因为什么问题而存在」。
- Coding base framework 的公开范式是 Microsoft engineering playbook：checklist 总入口 + 按域分章 + 「Knows their playbook. Follows their playbook. Fixes their playbook if it is broken.」的自用承诺——框架区应声明「这是我自己在用、会改的」，而非通用最佳实践汇编。

## 案例

### 1. Anthropic — Agent Skills 官方工程文章

- **定位**：Agent Skills 的权威说明文，回答「skill 是什么、怎么写、怎么组织」。
- **区域划分/导航结构**：文章内三段式目录：The anatomy of a skill → Developing and evaluating skills → The future of Skills；文末给 docs 与 cookbook 两个出口。
- **skills 组织方式**：skill = 含 `SKILL.md` 的目录；frontmatter 必填 `name` + `description`，启动时预载入 system prompt（第一层渐进披露）；正文第二层；`reference.md`、`forms.md` 等附属文件第三层。可附带可执行脚本。
- **首屏/solve-own-problem**：不靠口号，靠方法论第一条——「Start with evaluation: identify specific gaps… by running them on representative tasks and observing where they struggle」；另一条「Iterate with Claude：让 agent 把成功做法沉淀成 skill」。即：skill 源于自己跑出来的缺口。
- **对本项目的映射**：每个 skill 展示页照抄其分层——第一层 name/description 列表；点进去才是 SKILL.md 全文；「先评估缺口再写」可改写成每个 skill 的「起因」字段（它解决了我的哪个真实问题）。

### 2. skills.sh — 开放 Agent Skills 目录

- **定位**：「The Open Agent Skills Ecosystem」，跨 agent（Claude Code、Cursor、Codex 等 20+）的 skill 安装目录，`npx skills add owner/repo` 一键安装。
- **区域划分/导航结构**：顶栏五入口：**Skills**（排行榜）/ **Packs**（打包集合）/ **Topics**（按域浏览）/ **Official**（官方）/ **Audits**（安全审计）+ Docs。排行榜支持 All time / Trending / Hot 切换。
- **skills 组织方式**：Topic 页按工作域分组，每组一句话定位 + skill 数量，例如 "Agent workflow skills — How agents should operate — plan, debug, dispatch subagents, and run autonomous loops. (20 skills)"；还有 Design、Databases、Testing、Marketing 等。skill 条目 = 名称 + 所属 `owner/repo` + 安装量。
- **首屏/solve-own-problem**：首屏是安装命令与兼容 agent 列表，不讲个人故事（它是平台不是个人站）；可借鉴的是 topic 一句话描述的写法。
- **对本项目的映射**：`/skills` 列表页可借其「卡片 = 名称 + 所属仓库 + 一句话描述」；`/skills` 之下按 Daily / Coding+Agent Workflow / Topics 分组，分组页头部各写一句「这类工作是什么」（抄 topic 描述句式）。Packs（打包安装）一节可省略——个人站不需要 pack 抽象。

### 3. obra/superpowers — Agent skills 框架 + 开发方法论

- **定位**：「An agentic skills framework & software development methodology that works.」（GitHub 338k stars），作者 Jesse Vincent / Prime Radiant。
- **区域划分/导航结构**：README 顺序 = How it works → 安装（按 harness 分 14 种）→ The Basic Workflow（7 步）→ When Something Goes Wrong（诊断 skill）→ What's Inside（skill 清单）→ Philosophy → Contributing。仓库目录：`skills/`、`docs/`、`hooks/`、各 agent 的 plugin 目录。
- **skills 组织方式**：What's Inside 按生命周期四组：**Testing**（TDD）、**Debugging**（systematic-debugging 等）、**Collaboration**（brainstorming、writing-plans、code review、worktrees 等 9 个）、**Meta**（writing-skills、using-superpowers）。每个 skill 一句话说明「何时激活 + 做什么」，且强调「skills trigger automatically… Mandatory workflows, not suggestions」。Basic Workflow 的 7 步为：brainstorming → writing-plans → using-git-worktrees → subagent-driven-development/executing-plans → test-driven-development → requesting-code-review → finishing-a-development-branch，每步标注「何时激活」。
- **首屏/solve-own-problem**：How it works 第一段直接描述自用场景——「它不急着写代码，先问你到底想干什么」；Philosophy 四条（TDD、Systematic over ad-hoc、Complexity reduction、Evidence over claims）是作者自己的信条。方法论即卖点。另有独立的 "When Something Goes Wrong" 节：出问题时让 agent 调 `diagnosing-superpowers` skill 自查会话——把「skill 失效」本身也做成了 skill。

### 4. PatrickJS/awesome-cursorrules — 规则文件集合

- **定位**：41k stars 的 awesome 列表：增强 Cursor 的 `.mdc` 项目规则文件集合。
- **区域划分/导航结构**：Contents 三层：Why Cursor Rules → **Rules（13 个技术域分组）** → Directories / How to Use。分组含 Frontend Frameworks、Backend and Full-Stack、Mobile、Games、CSS、State Management、Database and API、Testing、Hosting、Build Tools、Language-Specific、Security、Documentation。
- **skills 组织方式**：单文件扁平存放于 `rules/`，每条 = 链接 + 一句话用途（如 "27 architecture rules preventing AI hallucinations…"）。分类只靠 README 分组，不做多级页面。
- **首屏/solve-own-problem**：Why 节用四个可验证收益（specific needs、consistency、reduced re-editing、team alignment）代替情怀；对本项目的启示是每个分区先答「为什么存在」。

### 5. andymatuschak.org — 个人研究者站点

- **定位**：应用研究者（tools for thought）个人主页，众筹资助（Patreon）。
- **区域划分/导航结构**：首页即分区目录，五块：**首屏自述**（身份 + current focus + 信念段落）→ **Projects: tools for thought**（5 个旗舰项目）→ **More work**（次要项目）→ **Working notes**（6 条 evergreen 笔记链到 notes.andymatuschak.org）→ **Letters from the lab**（月度 essays，部分 patron-only）→ 旧 ed-tech 作品与 misc。无传统博客流水首页，首页就是分区索引。
- **skills/framework 组织**：无 skill 概念；「Working notes」区即 evergreen 知识区——每条笔记一句话副标题（如 "Evergreen notes — Methods for developing ideas over time"）。
- **首屏/solve-own-problem**：第一段「I'm an applied researcher… My current focus is an augmented book which actively helps people understand, remember, and use what they read.」——一句话焦点，随后才是信念与履历。

### 6. swyx.io — Learn in Public

- **定位**：「Learn In Public」方法论发源站 + 个人 notebook。
- **区域划分/导航结构**：顶栏仅五项：**home / ideas / podcasts / about / subscribe**。文章页带 tag 过滤（#advice、#principles、#learn in public），`/ideas` 支持 hashtag 筛选与时间排序；侧栏有 "Follow a thread" 主题线索引。
- **skills/framework 组织**：无 skill 目录；以「canon 文章 + 关联链接链」组织方法论——每篇底部有 Related links 与作者补注，形成可浏览的主题网。
- **首屏/solve-own-problem**：核心句即 dogfooding 宣言——「**make the thing you wish you had found** when you were learning」；以及「I keep an almost-daily dev blog written for no one else but me」「the biggest beneficiary… is future you」。立场：内容先为自己写，别人受益是 icing。
- **对本项目的映射**：分区页顶部可放一句可引用的立场句（slogan 位），细节留在各分区副标题；tag 过滤式导航适合 docs/ideas 这类多主题区。

### 7. levels.io — Pieter Levels

- **定位**：独立开发者个人博客，首屏即产品列表。
- **区域划分/导航结构**：Nav：**home · stats · projects · rss · api · llms.txt · mcp · investments · contact**；首页内容三控件：Sort（latest/oldest/views）× Filter（blog / X posts / long form / presentations / podcasts）× Layout（list/cards）。另有 pinned 区（AMA、projects 总表、成名作）。
- **skills/framework 组织**：无 skill 区；`/projects` 是「所有项目总表」，等于作品框架区；`llms.txt` 与 `/mcp` 把站点本身暴露给 agent——个人站的「框架输出」直接做成机器可读端点。
- **首屏/solve-own-problem**：第二段即 dogfooding 模板——「I build internet startups by myself: Nomads.com, Remote OK, Hoodmaps, Photo AI and Interior AI. **All bootstrapped without funding and just me coding everything on my laptop.**」；文章标题大量使用因果句：「I made Hotelist.com because Airbnb… delete negative reviews」「I vibe coded my own Scrapingbee alternative and replaced my $249/mo plan with $1/mo」「Almost all my projects started by just messing around with no real goal」。
- **对本项目的映射**：Landing 第二段照此写「我为什么做这个站 / 用它解决我什么问题」；pinned 区（AMA、projects 总表）等价于首页的「常驻入口卡」，可放 issue #17 的三个区域入口。

### 8. microsoft/code-with-engineering-playbook — 公开的工程手册

- **定位**：把内部 engineering playbook 公开成 GitHub repo + MkDocs 站点（microsoft.github.io），2.8k stars。
- **区域划分/导航结构**：README 三层：职责声明 → **The Checklist（唯一必读入口：Engineering Fundamentals Checklist）** → 按域链接清单（Accessibility、Agile、Testing、Code Reviews、CI/CD、Design、Docs、Observability、Security、Source Control、UI/UX…），再分「通用 fundamentals」与「特定技术域 fundamentals」。正文全部在 `docs/`，用 mkdocs.yml 发布。
- **framework 组织方式**：每域一个 README + 子页；总入口永远是「一张 checklist」，其余按需下钻——与 skill 的渐进披露同构。
- **首屏/solve-own-problem**：开篇职责三连：「Knows their **playbook**. Follows their playbook. **Fixes their playbook if it is broken.** If they find a better playbook, they copy it.」——明确「这是自用且会被修改的活文档」，不是权威规范；「Why Have A Playbook」三条收益（效率、少踩坑、学他人经验）紧随其后。

## 可借鉴模式

1. **首页 = 分区索引，不是文章流**（andy 模式）：首屏一句话 current focus，其下 3–5 个分区卡片，每区一句话副标题。正好承载 issue #17 的 Landing + Personal 区域。
2. **首屏三件套**：身份一句话 + 当前焦点一句话 + 自用声明一句话（「这些 skill/框架是为我自己的问题写的，正在用、会改」）——融合 andy 的焦点式与 Microsoft playbook 的 fix-your-playbook 式。
3. **SKILLS 三分法直接映射现成分类**：Daily SKILL ↔ 个人日常产出；Coding SKILL / Agent Workflow ↔ skills.sh 独立 topic "Agent workflow skills"（plan/debug/dispatch subagents）+ superpowers 的 Collaboration 组；Different Topics ↔ skills.sh 的按域 Topic 列表。每个 skill 卡片 = name + 一句话 description（frontmatter 原样展示，符合 Anthropic 渐进披露）。
4. **Coding 框架区用「checklist 总入口 + 按域下钻」**（Microsoft playbook）：一个「工程原则 checklist」页作总纲，其余按域分页；页头声明自用、欢迎指出问题。
5. **区域页先讲 workflow 再列清单**（superpowers 顺序）：读者先看到「我平时怎么用这些 skill」的 5–7 步流程，再进清单。
6. **因果句标题范式**（levels.io）：每个作品/文章用「我做了 X，因为 Y」；把 dogfooding 写成事实标题，而非 landing 上的形容词。
7. **「make the thing you wish you had found」可作为 slogan 源**（swyx）：一句可引用的立场句放首屏或 footer，比「solve your own problem first」直译更有出处感。
8. **分区命名用工作域而非内容类型**（skills.sh topics）：「Agent workflows」「Testing」「Topics」比「文章/视频/笔记」更能引导 agent 用户。

与 issue #17 三个焦点的对应关系：

| issue #17 焦点 | 采用的模式 | 来源案例 |
| --- | --- | --- |
| (1) Landing Page | 首屏三件套（身份 + current focus + 自用声明）+ 分区索引式首页 | andymatuschak.org、levels.io、microsoft playbook |
| (2.1) Coding base framework | checklist 总入口 + 按域下钻 + 「fix your playbook if broken」声明 | microsoft/code-with-engineering-playbook |
| (2.2) SKILLS 三分 | Daily / Coding+Agent Workflow / Topics 分组，卡片 = name + 一句话 description | skills.sh Topics、obra/superpowers 分组、Anthropic 渐进披露 |
| (3) solve own problem first | 因果句标题 + 「make the thing you wish you had found」立场句 + 官方「start with evaluation」方法 | levels.io、swyx、Anthropic engineering |

## 不适合本项目的做法

- **skills.sh 的安装量排行榜 / Trending / Hot**：需要真实安装数据与流量，个人站无数据源，硬做会是空榜。
- **20+ agent 兼容矩阵、`npx` 安装命令**：本站是写作/展示站，不是包分发平台；skills 目录页放「如何在 Claude Code 里安装」一句话即可，不必做跨 harness 适配表。
- **superpowers 的 14 种 harness 安装说明 + 商业支持区块**：维护成本高，与个人写作站定位不符。
- **levels.io 的超密文章流 + 多维 Sort/Filter 控件**：日更千条级别才需要；本站内容量小，复制会做出大量空过滤态。
- **patron-only 内容墙**（andy 的 Letters 锁文）：需要订阅基础设施，issue #17 未涉及付费，不引入。
- **awesome-cursorrules 的单层巨 README + 赞助商区块**：13 类 × 上百条的扁平清单只适合 awesome 列表，站点侧应每区 ≤ 8 张卡片，超出则建二级页。
- **Microsoft playbook 的企业级 lint/CI 工具链**（mega-linter、jscpd、lychee 等）：文档站不需要这套门禁。
- **superpowers 的会话诊断 / 遥测区块**：涉及遥测开关与版本上报说明，个人写作站无对应基础设施，不搬。
- **andy 的 notes 双站架构**（主站 + notes.andymatuschak.org 链接库）：双域名、双部署，维护成本高于收益；本项目 docs/ 内分区即可实现同等结构。

## 来源

以下 URL 均在本次调研中实际抓取（2026-12-15）；`maggieappleton.com` 与 `tana.pub` 多次超时/未取得正文，故本报告不含其任何结论：

- https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
- https://skills.sh/
- https://skills.sh/topic
- https://github.com/obra/superpowers
- https://github.com/PatrickJS/awesome-cursorrules
- https://andymatuschak.org/
- https://www.swyx.io/learn-in-public
- https://levels.io/
- https://github.com/microsoft/code-with-engineering-playbook
