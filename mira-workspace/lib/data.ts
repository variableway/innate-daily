import type { WorkItem } from "@mira/core";
import type { AgentTone } from "@/modules/workspace/lib/types";

const createdAt = "2026-11-19T08:30:00.000Z";
const updatedAt = "2026-11-19T09:41:00.000Z";

export const initialWorks: WorkItem[] = [
  { id: "work-browser-review", goal: "评审并优化 Elio 产品页面", project: "北美新品计划", status: "planning", ownerAgentId: "mira", progress: 0, contextIds: [], createdAt, updatedAt },
  { id: "work-research", goal: "宠物饮水机亚马逊选品调研", project: "北美新品计划", status: "waiting_user", ownerAgentId: "research", progress: 86, contextIds: ["annotation-product-title"], createdAt, updatedAt },
  { id: "work-commerce-copy", goal: "完成新品上架文案与关键词", project: "北美新品计划", status: "running", ownerAgentId: "commerce", progress: 64, contextIds: [], createdAt, updatedAt },
  { id: "work-product-page", goal: "设计产品落地页与卖点结构", project: "北美新品计划", status: "running", ownerAgentId: "product", progress: 42, contextIds: [], createdAt, updatedAt },
  { id: "work-weekly-report", goal: "整理本周店铺经营数据", project: "店铺周报", status: "planning", ownerAgentId: "commerce", progress: 12, contextIds: [], createdAt, updatedAt },
  { id: "work-review-insights", goal: "竞品评论痛点归类", project: "用户洞察", status: "completed", ownerAgentId: "research", progress: 100, contextIds: [], createdAt, updatedAt },
];

export interface WorkspaceFile {
  id: number;
  name: string;
  kind: "文档" | "表格" | "图片" | "演示";
  size: string;
  updated: string;
  owner: string;
  tone: AgentTone;
}

export const workspaceFiles: WorkspaceFile[] = [
  { id: 1, name: "宠物饮水机选品调研报告", kind: "文档", size: "2.4 MB", updated: "10 分钟前", owner: "选品调研", tone: "violet" },
  { id: 2, name: "亚马逊美国站关键词清单", kind: "表格", size: "864 KB", updated: "28 分钟前", owner: "电商运营", tone: "orange" },
  { id: 3, name: "新品首图与详情页结构", kind: "图片", size: "12.8 MB", updated: "1 小时前", owner: "产品研发", tone: "yellow" },
  { id: 4, name: "北美新品立项汇报", kind: "演示", size: "6.2 MB", updated: "昨天 16:20", owner: "Mira Bot", tone: "mira" },
  { id: 5, name: "店铺第 46 周经营数据", kind: "表格", size: "1.1 MB", updated: "周一 09:30", owner: "电商运营", tone: "orange" },
  { id: 6, name: "用户评论洞察与产品机会", kind: "文档", size: "3.7 MB", updated: "11 月 16 日", owner: "选品调研", tone: "cyan" },
];

export interface AutomationItem {
  id: number;
  name: string;
  description: string;
  schedule: string;
  runs: number;
  enabled: boolean;
  tone: AgentTone;
}

export const initialAutomations: AutomationItem[] = [
  { id: 1, name: "每日店铺经营简报", description: "汇总订单、广告和库存变化，异常项会单独提醒。", schedule: "每天 09:00", runs: 46, enabled: true, tone: "orange" },
  { id: 2, name: "竞品价格监测", description: "追踪重点竞品价格与优惠券，发现变化后生成对比。", schedule: "每 4 小时", runs: 128, enabled: true, tone: "violet" },
  { id: 3, name: "库存补货预警", description: "按照近 14 天销量预估可售天数，低于安全线时通知。", schedule: "每天 08:30", runs: 32, enabled: true, tone: "cyan" },
  { id: 4, name: "每周用户评论洞察", description: "自动归类新增评论中的高频问题，并同步给产品研发。", schedule: "每周一 10:00", runs: 12, enabled: false, tone: "yellow" },
];

