---
title: "Re-think Daily Site 调研总览：三路报告索引与跨报告结论"
slug: rethink-site-research-overview
date: 2026-12-15
author: Innate Team
category: research
tags: [research, site-structure, landing-page, issue-17]
status: published
excerpt: "对应 issue #17 的总纲：idea→output 流水线、每日计划与记录、Skills 区域与 solve-own-problem 三路调研的索引与跨报告结论，配套重构规划 rethink-site-refactor-plan.md。"
---

# Re-think Daily Site 调研总览：三路报告索引与跨报告结论

> 对应 [issue #17](https://github.com/variableway/innate-daily/issues/17)。
> 三个子题各有分报告，本文是索引 + 跨报告结论；
> 落地方案见 [rethink-site-refactor-plan](../ideas/rethink-site-refactor-plan.md)。

## 分报告索引

| # | 报告 | 对应 issue 条目 |
|---|---|---|
| 1 | [idea-to-output-pipeline.md](./idea-to-output-pipeline.md) | Idea Management：Idea Inbox → Idea to Action → Action to Output → Input→Output |
| 2 | [daily-plan-to-output.md](./daily-plan-to-output.md) | Daily Activity Planning and Recorder：规划次日 → 完成任务 → Task into Output→社交媒体 |
| 3 | [skills-areas-and-dogfooding.md](./skills-areas-and-dogfooding.md) | Personal Areas：Landing Page / Coding base framework / SKILLS 三分 / solve own problem first |

调研方式：逐站实际抓取官网与仓库 README（webfetch），不采信搜索摘要；
抓不到正文的来源在各报告「来源」节显式列为未采用。三份报告共覆盖
**24 个真实站点/产品**（Tana 双站、Heptabase、Capacities、Reflect、
Obsidian Publish、Backlog.md、Napkin、PARA、Sunsama、Amazing Marvin、
Tweek、Day One、Five Minute Journal、Anthropic Agent Skills、skills.sh、
superpowers、awesome-cursorrules、andymatuschak.org、swyx.io、levels.io、
microsoft engineering playbook 等）。

## 结论速览（跨报告）

| 问题 | 答案 |
|---|---|
| **两条流水线能否合成一个模型？** | 能。三路调研收敛到同一个骨架：**捕获（Inbox/今日页）→ 结构化（stage 状态位）→ 执行（每日仪式）→ 只读投影（Output）**。Idea 管线与每日闭环不是两套系统，是同一条管线的「按题组织」与「按天组织」两个视图 |
| **静态站如何表达流转？** | frontmatter 即状态机：`stage: inbox\|action\|output` + `status: draft\|published`。跨阶段视图 = 构建期 glob + 字段过滤（Tana Search node / Backlog.md Ready filter 的静态等价物），零后端 |
| **Landing Page 的公式是什么？** | 首屏三件套（身份一句话 + current focus 一句 + 自用声明一句）→ 编号步骤画出 4 段管线（Napkin 1–4 范式）→ 分区索引卡（andy 模式：首页即分区目录，不是文章流） |
| **每日环节怎么落地？** | 仪式挂导航（Sunsama：Daily rituals = Plan / Shutdown）；每天一个 markdown 容器 + 固定 prompt 段（Marvin Day Notes / Five Minute Journal）；未完成顺延不追责（Marvin/Tweek rollover）——这就是 issue #17 (2)→(1) 的回环 |
| **Task→Output→社媒怎么落地？** | Shutdown 语义：从当日记录勾选 public 条目 → 渲染成可发布笔记（Sunsama highlights「发布或私密二选一」）。「Output」不是新内容类型，是既有 md 的只读投影 + 分享文案复制 |
| **SKILLS 三分有外部佐证吗？** | 有：skills.sh 把 "Agent workflow skills" 列为独立 topic；superpowers 按 Testing/Debugging/Collaboration/Meta 分组。卡片 = name + frontmatter 一句话 description（Anthropic 渐进披露） |
| **Coding base framework 的范式？** | Microsoft playbook：一张 checklist 总入口 + 按域下钻 + 「fix your playbook if it is broken」自用声明 |
| **solve own problem first 怎么写？** | 写成事实不写成口号：因果句标题（levels.io「I made X because Y」）+ swyx「make the thing you wish you had found」立场句 + Anthropic「start with evaluation」方法（skill 从自己真实任务的缺口长出来） |
| **组织学依据** | PARA「organize by actionability」：按流水线阶段分区，主题只做标签——直接支撑 issue #17「按管线重思站点」 |
| **要避开什么** | 实时同步视图、审批流 SaaS、对象计数器、热度排行榜、多工具 intake、AI 排程、推送提醒、强制社交分享——全部依赖后端或真实数据源，静态站硬做即空壳 |

## 两条流水线的合流（issue 主线 A × B）

```
        按题（Idea Management）          按天（Daily Activity Planning）
        ─────────────────────           ─────────────────────────────
捕获     idea Inbox            ←──────→  今日页（plan 段）
结构化   stage: inbox→action   ←──────→  两步式计划：先说重点，再挑任务
执行     idea → action          ←──────→  完成打勾 + 顺延 rollover
输出     action → output        ←──────→  Shutdown：勾选 highlights
出口     Input→Output 通路      ←──────→  Task → Output → 社媒（复制/发布为笔记）
```

同一份 md，两个视图：`stage` 字段驱动按题视图（/ideas 三段筛选），
日期文件名驱动按天视图（/daily 日历）；两者都只读投影到 Writing /
Collections 两个出口——这就是「Input→Output」在静态站的完整实现。

## 与既有研究的关系

- issue #12（前端设计 SKILL 系列）解决「内容怎么好看、可解释」；
  本轮解决「站点按什么骨架组织」——正交，新骨架落地后 #12 的
  visual-explain 等成果可直接挂进新分区。
- [executable-tutorials-research](../ideas/executable-tutorials-research.md)
  （issue #9）解决「内容怎么可执行」，同理是新结构下的内容能力件。

## 开放问题（待定）

1. 每日记录默认公开还是默认 draft？（静态站部署即公开，隐私边界要先定）
2. Skills 单一数据源放 `skills/**/SKILL.md`（仓库即站点）还是复制进
   `docs/skills/`？
3. 「社媒出口」做到什么程度：复制分享文案（L0）够不够，要不要
   intent 链接（L1）？
4. 旧内容（已删除的 docs_backup/）是否回迁进新分区？
