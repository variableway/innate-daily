import type { WorkStatus } from "@mira/core";

export const workStatusLabels: Record<WorkStatus, string> = {
  draft: "草稿",
  planning: "排队中",
  running: "进行中",
  waiting_user: "待确认",
  blocked: "已阻塞",
  completed: "已完成",
  cancelled: "已取消",
  failed: "失败",
};

export const workSchedules: Record<string, string> = {
  "work-research": "今天 10:30",
  "work-commerce-copy": "今天 14:00",
  "work-product-page": "明天 18:00",
  "work-weekly-report": "周五 12:00",
  "work-review-insights": "昨天 17:42",
};

export function workStatusVariant(status: WorkStatus): "default" | "secondary" | "success" | "warning" {
  if (status === "completed") return "success";
  if (status === "waiting_user" || status === "blocked" || status === "failed") return "warning";
  if (status === "running") return "default";
  return "secondary";
}
