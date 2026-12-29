---
title: 从每日计划到可分享产出：产品调研报告
slug: daily-plan-to-output
date: 2026-12-15
author: Innate Team
category: research
tags: [research, daily-planning, journaling, build-in-public, issue-17]
status: published
excerpt: 调研 Sunsama、Amazing Marvin、Tweek、Day One、Five Minute Journal 等产品如何结构化"计划→执行→记录→分享"每日闭环，提炼 re-think-daily 站点可复用的模式与应规避的后端依赖做法。
---

# 从每日计划到可分享产出：产品调研报告

> 对应 [issue #17](https://github.com/variableway/innate-daily/issues/17)。

## 结论速览

| 问题 | 答案 |
| --- | --- |
| 业界如何拆解"计划→执行→记录→分享"？ | Sunsama 把一天拆成显式仪式：Intake → Planning → Focus → Shutdown，Shutdown 产出可分享的当日 Highlights |
| 计划环节的首屏应该放什么？ | 先让用户说"今天什么重要"（优先级脑暴），再给候选任务短名单（Sunsama）；或容量条 + 分区列表（Marvin） |
| 任务完成如何被"看见"？ | 进度条（Marvin "4 of 7 tasks" + 应到进度标记）、Worked/Planned 实际 vs 计划对比（Sunsama Shutdown） |
| 未完成任务怎么办？ | 自动顺延到明天（Marvin automatic rollover、Tweek "roll it to tomorrow"、Sunsama shutdown 的 "Didn't get to" 分栏）——不做惩罚，只做搬运 |
| 记录（Recorder）怎么和任务共存？ | Marvin 给"每一天"挂一条富文本 Day Notes（可配 prompt 模板）；Day One 用日历视图 + On This Day + streak 让旧记录被回访 |
| 分享（Output → 社媒）如何落地？ | Sunsama 的 Shutdown 明确二选一："Publish your highlights… or keep them as a journal"——一键发 Slack/Teams/邮件，或私密保留 |
| 结构化 prompt 是否值得抄？ | Five Minute Journal 用固定 5 问（早：3 感恩 + 自我肯定；晚：今日亮点 + 教训）把"写什么"的决策成本降到 5 分钟 |
| 对本静态站的启示？ | 用纯 markdown 文件承载每日 plan/record/share 三段，"分享"退化为"渲染成可发布笔记页"，不引入任何同步/后端 |

## 摘要

- 最完整的"每日仪式"参考是 Sunsama：导航直接暴露 Daily rituals（Plan / Shutdown）与 Weekly rituals（Plan / Review），一天有明确的开始与结束两个仪式点，而非无限滚动的任务清单。
- Shutdown（收工仪式）是"任务 → 可分享产出"的枢纽：系统从已连接工具里起草当日 Highlights（合并的 PR、处理完的反馈、发布的 changelog），用户只需确认，然后可一键分享到 Slack/Teams/邮件或留作私密日志。
- 计划不是从空白开始：Sunsama 让用户先说"今天什么重要"，再从各工具拉候选任务短名单；Marvin 用"已计划时长 vs 个人典型容量"的容量条防止过度规划。两者都是"先约束、后选择"。
- 完成感来自可视化进度：Marvin 的当日进度条附带"此刻应到哪"的标记；Sunsama 在收工页并列 Worked / Planned 时间与周目标进度，让"完成"可度量。
- 未完成任务一律"顺延不追责"：Marvin、Tweek、Sunsama 都把剩余任务滚到明天并在收工页单列 "Didn't get to"，这是静态站最容易实现且最贴合 issue #17 的一环。
- 记录层的共同做法是"给每天一个容器"：Marvin 的 Day Notes、Day One 的按日条目 + 模板 + streak，都把"当天写点什么"变成填空题而非作文题。
- 分享的本质是把"当日亮点"从私密日志中抽出来变成一条对外消息（Sunsama 的 highlights → Slack），这正是 issue #17 "Task into Output → social media" 的产品化形态。
- 高度依赖后端的能力（多工具 intake、AI 自动排程、日历同步、推送提醒、跨端 streak）不适合本项目；可借鉴的是其**信息结构与仪式文案**，不是其架构。

## 案例

以下 5 个案例均为本次实际抓取官网页面所得；每个案例按"定位 / 每日流程结构（plan·complete·record·share）/ 导航与首屏 / 可复用交互"四栏拆解。

### Sunsama

| 维度 | 内容 |
| --- | --- |
| 定位 | "Orchestrate your entire day from a single app"——个人每日工作编排工具，核心是把散落在 Gmail/GitHub/Linear/Slack/Notion 等处的工作汇成一天的现实计划 |
| 每日流程结构 | Intake（从各工具收任务）→ Planning（按优先级生成当日计划）→ Focus（沿清单执行，任务下挂对话）→ Shutdown（收工复盘并分享）。另有 Weekly rituals：Plan / Review |
| 计划（plan） | 首屏输入"我的今天重点是……"（如"review the launch feedback and ship improvements"），一键 `Plan my day` 后从各工具给出 "Suggested for today / Worth a look" 两档候选短名单，每条带来源图标（GitHub #1287、Linear ENG-342 等）与估时 |
| 完成（complete） | 每个任务带 `0:55/1:45` 形式的"已用/预估"计时；任务可标 Working… 状态；日历与任务列表并排显示当天时间块 |
| 记录（record） | Shutdown 页自动生成三块内容：① Highlights（"What were the noteworthy things you did today?"，从工具活动起草，如"Batch member lookups… Merged"）② Other activities（仅自己可见的当日活动流）③ Today in review（计划 vs 实际时间、未完成清单、周目标进度） |
| 分享（share） | 原文："Publish your highlights when you're done for the day. Post them to Slack or Teams, email them, or keep them to yourself."——分享与私密是并列入口，不是强制社交 |
| 导航与首屏 | 左侧固定导航：Today / This week / Board / Calendar / Focus + 分组仪式入口（Daily rituals: Plan, Shutdown；Weekly rituals: Plan, Review）+ Backlog。首屏即"今天"，仪式是导航的一等公民 |
| 可复用交互 | ① 仪式入口挂在主导航 ② 计划页"优先级 → 候选短名单"两步式 ③ 收工页 Highlights（可编辑、可发布）+ Didn't get to（顺延）双栏 ④ 每条任务显示来源图标与"本周目标"归属标签 |

### Amazing Marvin

| 维度 | 内容 |
| --- | --- |
| 定位 | 高度可定制的个人生产力/To-Do 应用（"只有你打开的功能才出现"），主打 ADHD / 反超载人群 |
| 每日流程结构 | 规划（Funnel：从所有任务收敛到一个任务；Daily Planning）→ 执行（Focus Mode、计时器）→ 记录（Day Notes、Daily Stats）→ 顺延（automatic rollover） |
| 计划（plan） | "Capacity Awareness"：任务估时之和 vs "Typical capacity"（如 6h30m planned / 8h capacity）的容量条；分区组织（Morning/Afternoon/Evening、Essential/Bonus、自定义），每分区显示小计时长 |
| 完成（complete） | 当日进度条 "Day Progress: 4 of 7 tasks"，并带"Now"标记指示按时间应完成到哪，超出/落后一眼可判；另有简单列表 / Agenda / 完整日历三种视图 |
| 记录（record） | **Day Notes**：每天附带一条富文本笔记，用于 intentions / reflections，可建带 prompt 的模板每日自动出现；**Daily Stats**：按小时的活动条形图 + 按类别的时间去向分解 |
| 分享（share） | 无内置社交分享；产出面向"回顾"（Daily Stats、streaks、gamification 积分/等级），分享需导出 |
| 导航与首屏 | 功能按五组目录组织：Planning & Scheduling / Focus & Execution / Organization / Motivation & Habits / ADHD & Anti-Overwhelm，全部可开关；官网首屏先卖"可开关的功能目录"再卖下载 |
| 可复用交互 | ① 容量条（计划量 vs 个人容量）② "应到进度"标记的进度条 ③ 未完成自动顺延开关 ④ 每日富文本 Day Notes + prompt 模板 ⑤ 分区小计时长 |

### Tweek

| 维度 | 内容 |
| --- | --- |
| 定位 | 极简周计划与 To-Do（"feels as natural as pen and paper"），默认周视图 |
| 每日流程结构 | 周/月/日视图排任务 → 打勾完成 → 未完成自动滚到明天（"Automate: Check things off, keep it tidy. And if something's left, we'll roll it to tomorrow. No task left behind."） |
| 计划（plan） | 以"周"为默认粒度规划（而非单日），颜色标签分类，支持重复任务、提醒、子任务/清单/附件 |
| 完成（complete） | 打勾即完成；颜色 + 搜索（下滑搜索、按颜色标签过滤）承担"回顾今天做了什么" |
| 记录（record） | 任务可附 note；无独立日记层——记录寄生在任务上 |
| 分享（share） | 任务可通过链接分享（"share tasks via link, even outside Tweek"）；日历可多人共享；另有可打印周模板（纸质周计划） |
| 导航与首屏 | 首屏即周历本身；Features / Printable / Workflow / Changelog / Blog 为二级入口。官网以"周视图截图 + 一句话特性"逐屏滚动 |
| 可复用交互 | ① 周粒度默认视图 + 日视图放大 ② 颜色标签体系 ③ "没做完就滚到明天"的一句话承诺 ④ 可打印/可导出的静态周报形态（与静态站理念天然契合） |

### Day One（journaling）

| 维度 | 内容 |
| --- | --- |
| 定位 | 个人日记应用（Automattic 旗下），卖点是"actually go back and read"——让旧记录被回访 |
| 每日流程结构 | 随时记录（多入口：App、邮件、浏览器扩展、语音）→ 自动补元数据（时间/天气/步数）→ 按日历/标签回访 → 长期沉淀（On This Day、streak、印书） |
| 计划（plan） | 无任务计划层；用 **journaling reminders**（自定义提醒）+ **journal templates**（模板给条目结构）承担"每天定时写、按格式写" |
| 完成（complete） | **Journal streaks** 连续记录天数；Calendar view 预览有条目的日期——"完成"= 日历上点亮的格子 |
| 记录（record） | 核心：多本 journal（按生活面向分册）、富文本 + markdown、标签/收藏/搜索、地图视图、照片视频音频 |
| 分享（share） | 私密为默认（端到端加密、passcode）；对外动作是"导出"与"印成书"，而非社媒推送 |
| 导航与首屏 | 官网首屏按"简单好用 → 云端安全 → 多媒体 → 跨设备 → 会回读 → 养成习惯"逐节展开，把"回读机制"（On This Day / Calendar / streaks）放在显要位置 |
| 可复用交互 | ① 日历热力式条目总览 ② On This Day 旧日回访 ③ 模板 + 提醒养成习惯 ④ 连续天数 streak |

### Five Minute Journal

| 维度 | 内容 |
| --- | --- |
| 定位 | 引导式感恩日记（纸质 + App），2013 年起的"guided journaling"标杆，核心承诺：每天 5 分钟 |
| 每日流程结构 | **Morning Routine**：3 件感恩之事 + 1 句自我肯定（外加当日引言）→ 白天行动 → **Night Routine**：今日亮点（Highlights of the Day）+ 教训（Lesson Learned）→ 每周一个 Weekly Challenge |
| 计划（plan） | 晨间段承担"计划"：肯定句 + "what is within your power to make this new day great"——计划被表述为意图（intention）而非任务列表 |
| 完成（complete） | 无任务打勾；完成感来自"6 个月每日页面填满"的实体进度与每周挑战 |
| 记录（record） | 晚间段固定两问：亮点 + 教训——把复盘压缩为两个填空题 |
| 分享（share） | 无数字分享；鼓励回看（"look back through this journal to zoom in on who you were"） |
| 导航与首屏 | 产品页按 "How to use"（引言/周挑战/感恩/肯定/亮点/教训 六步图解）→ Morning/Night Routine 两段式说明展开 |
| 可复用交互 | ① 早/晚两段固定 prompt（各 2-3 问）② 每周挑战打破日复一日 ③ "5 分钟"的承诺式文案降低开始成本 |

## 可借鉴模式

| 模式 | 出处 | 对本项目的含义 |
| --- | --- | --- |
| 仪式挂在导航上 | Sunsama（Daily rituals: Plan / Shutdown） | 站点导航直接放"计划明日 / 今日收工"两个入口，而不是把它们藏进某个设置页 |
| 两步式计划：先说重点，再给候选 | Sunsama Planning | 计划页第一步是"明天最重要的一件事"填空，第二步才是任务清单挑选 |
| 容量条防过度规划 | Marvin capacity awareness | 计划页显示"已排时长 / 我的容量"，超了变色——纯前端计算即可 |
| 顺延不追责 | Marvin / Tweek / Sunsama shutdown | 每日记录固定有 "未完成 → 自动归入明日" 分栏，作为 issue #17 的 (2)→(1) 回环 |
| 每天一个容器 + prompt 模板 | Marvin Day Notes、Five Minute Journal | 每个日期对应一个 markdown 文件，内含 plan / done / highlight / lesson 四段固定小标题，写不出来时靠 prompt 兜底 |
| 收工页 = 复盘 + 分享二合一 | Sunsama Shutdown | "今日"页在完成态切换为 review 态：亮点可编辑，附"复制为分享文案 / 发布为笔记"按钮 |
| 进度可视化 | Marvin 进度条 + 应到标记、Day One 日历/streak | 用日历格热力图或"本周 N/7 天有记录"呈现连续性，数据全部来自已有 markdown 文件 |
| 分享 = 从私密日志抽一条对外消息 | Sunsama highlights → Slack | "Output" 不是新内容类型，而是当日记录中被勾选为 public 的条目，渲染到 Landing/写作页 |
| 旧内容回访 | Day One On This Day | 写作页可加"一年前的今天"区块，按日期文件名检索，零后端 |

## 不适合本项目的做法（静态站、无后端、纯 markdown 数据）

- **多工具 Intake 与集成矩阵**（Sunsama 的 Gmail/GitHub/Linear/Slack/Notion 拉取、Tweek 的日历同步/MCP/API）：需要 OAuth、轮询与服务端；静态站只能用"手写任务列表 + frontmatter 来源标签"模拟。
- **AI 自动生成当日计划**（Sunsama 的 planning agent 输入一句话生成 plan）：依赖 LLM 服务端调用；可降级为"从上周未完成 + 模板任务中本地推荐"。
- **真实时间追踪与统计图表**（Sunsama 的 Worked/Planned 计时、Marvin 的 Daily Stats 活动条形图）：需要后台持续记账；静态站最多展示用户手填的预估时长。
- **推送/定时提醒与 streak 的防作弊计数**（Shutdown 提醒、Day One reminders/streaks、Marvin gamification）：无服务端无法可靠推送与存储连续天数；streak 可由 git 提交/文件日期推导展示，但不做强一致。
- **端到端加密与多 journal 隔离**（Day One）：安全模型远超个人静态站需要。
- **强制社交分享流**（把每日记录默认发到社媒）：与"先解决自己的问题"的隐私前提冲突；应学 Sunsama——分享是并列入口，默认私密。
- **任务级实时协作/多用户共享日历**（Tweek Teams、Sunsama workspaces）：超出 issue #17 的个人闭环范围。
- **把记录塞进任务备注**（Tweek 的 note-on-task）：会稀释"Recorder"作为独立环节的表达；本项目应保留独立的每日记录页。

## 来源

实际抓取（webfetch，2026-12-15）：

- https://sunsama.com/ — 首页：导航结构（Daily/Weekly rituals）、Planning/Focus/Align 各节的产品截图与文案
- https://sunsama.com/product/shutdown — Shutdown 页：Highlights 起草、Other activities、Today in review、顺延分栏、"Share what you got done, or keep it as a journal"
- https://www.amazingmarvin.com/features — 功能总目录与五组分类、可开关特性说明
- https://www.amazingmarvin.com/features/day-planning/ — 容量条、分区、多视图、Day Progress、automatic rollover、Day Notes、Daily Stats
- https://tweek.so/ — 周视图定位、Automate 顺延文案、颜色/重复/共享/打印特性
- https://dayoneapp.com/features/ — 模板、提醒、streak、Calendar view、On This Day、多 journal、导出/加密
- https://fiveminutejournal.com/ — Morning/Night Routine 各 prompt、Weekly Challenge、5 分钟承诺

抓取失败（未作为事实依据）：

- https://sorted3.com/ — DNS 解析失败；https://sorted.app/ 为同名照片清理应用，与 Sorted³ 计划应用无关，未采用
- https://help.obsidian.md/plugins/daily-notes — 页面无正文（JS 渲染），未采用
- https://docs.logseq.com/#/page/journals — 响应超限，未采用
- web-search-prime / web-reader MCP — 配额耗尽（error 1113），改用内置 webfetch

研究缺口：indie hacker 公开 changelog / build-in-public 个人站、Obsidian daily notes 与 Logseq journal 的页面本次未能抓到正文，故报告不含这三类的 verified 案例；后续如需补充，应优先抓取可静态渲染的帮助文档或作者博客原文。
