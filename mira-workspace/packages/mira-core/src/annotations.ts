import type { AgentProfile, BrowserAnnotation, WorkItem } from "./contracts";

export function formatAnnotationForAgent(annotation: BrowserAnnotation, target: AgentProfile, work?: WorkItem) {
  const lines = [
    `请${target.kind === "team" ? "安排团队" : "作为「" + target.name + "」"}处理一条网页标注。`,
    work ? `\n工作目标：${work.goal}（${work.id}）` : "",
    `\n页面：${annotation.pageTitle}`,
    `URL：${annotation.url}`,
    `元素：${annotation.tagName}`,
    `选择器：${annotation.selector}`,
    `元素摘要：${annotation.snippet}`,
    `用户评论：${annotation.comment}`,
    `\n请保留以上页面上下文。需要修改时先给出具体方案；信息不足时只询问必要问题。`,
  ];
  return lines.filter(Boolean).join("\n");
}
