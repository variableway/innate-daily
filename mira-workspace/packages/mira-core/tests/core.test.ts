import assert from "node:assert/strict";
import { test } from "node:test";
import { agentProfiles, formatAnnotationForAgent, MockMiraRuntime, canTransitionWork, type BrowserAnnotation, type WorkItem } from "../src/index";

const work: WorkItem = {
  id: "work-launch",
  goal: "完成新品上市",
  project: "北美新品计划",
  status: "planning",
  ownerAgentId: "mira",
  progress: 20,
  contextIds: [],
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
};

const annotation: BrowserAnnotation = {
  id: "annotation-1",
  url: "/browser-demo",
  pageTitle: "Elio 智能宠物饮水机",
  selector: "#product-title",
  tagName: "h1",
  snippet: "Elio 智能宠物饮水机",
  comment: "突出 3L 容量",
  createdAt: new Date(0).toISOString(),
  resolved: false,
};

test("work state only allows declared transitions", () => {
  assert.equal(canTransitionWork("running", "waiting_user"), true);
  assert.equal(canTransitionWork("completed", "running"), false);
});

test("annotation envelope retains target, work and element context", () => {
  const prompt = formatAnnotationForAgent(annotation, agentProfiles[1], work);
  assert.match(prompt, /选品调研/);
  assert.match(prompt, /work-launch/);
  assert.match(prompt, /#product-title/);
  assert.match(prompt, /突出 3L 容量/);
});

test("mock runtime resumes the same work session and supports model-aware turns", async () => {
  const runtime = new MockMiraRuntime();
  runtime.registerWork(work);
  const first = await runtime.openWork(work.id, "research");
  const resumed = await runtime.openWork(work.id, "research");
  assert.equal(first.runtimeSessionId, resumed.runtimeSessionId);
  await runtime.sendMessage({ sessionId: first.runtimeSessionId, text: "开始调研", model: "deepseek-reasoner" });
  await runtime.sendMessage({ sessionId: first.runtimeSessionId, text: "继续比较价格带", model: "deepseek-reasoner" });
  assert.equal(runtime.getMessages(first.runtimeSessionId).length, 4);
  assert.match(runtime.getMessages(first.runtimeSessionId)[3].text, /第 2 轮/);
});

test("annotation forwarding can target a team", async () => {
  const runtime = new MockMiraRuntime();
  runtime.registerWork(work);
  const result = await runtime.forwardAnnotation({ annotation, targetAgentId: "commerce-team", workId: work.id });
  assert.equal(result.target.kind, "team");
  assert.match(result.prompt, /安排团队/);
  assert.equal(result.session.agentId, "commerce-team");
});
