import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";

const baseURL = process.env.MIRA_TEST_URL ?? "http://127.0.0.1:3000";
const executablePath = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const artifacts = new URL("../test-results/", import.meta.url).pathname;
await mkdir(artifacts, { recursive: true });

const browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox"] });
const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, locale: "zh-CN" });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));
const thread = page.locator('[aria-live="polite"]');

async function assertLatestReplyVisible(targetPage, targetThread) {
  const latest = targetThread.locator('[data-message-role="assistant"]').last();
  await latest.waitFor();
  await targetPage.waitForFunction(() => {
    const replies = document.querySelectorAll('[aria-live="polite"] [data-message-role="assistant"]');
    const reply = replies.item(replies.length - 1);
    const viewport = reply?.closest("[data-radix-scroll-area-viewport]");
    if (!reply || !viewport) return false;
    const messageRect = reply.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();
    return messageRect.top >= viewportRect.top - 1 && messageRect.bottom <= viewportRect.bottom + 1;
  });
  const messageBox = await latest.boundingBox();
  const viewportBox = await latest.locator('xpath=ancestor::*[@data-radix-scroll-area-viewport]').boundingBox();
  assert.ok(messageBox && viewportBox, "The latest reply and its scroll viewport should have bounding boxes");
  assert.ok(messageBox.y >= viewportBox.y - 1, `Latest reply top ${messageBox.y} should be inside viewport ${viewportBox.y}`);
  assert.ok(messageBox.y + messageBox.height <= viewportBox.y + viewportBox.height + 1, "Latest reply should be fully visible above the flex footer");
}

try {
  // Mouse selection, persistence and reload restoration remain covered.
  await page.goto(`${baseURL}/?view=browser`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "标注页面", exact: true }).click();
  const frame = page.frameLocator("iframe");
  await frame.locator('html[data-mira-annotation-ready="true"]').waitFor();
  await frame.locator("#product-title").click();
  const comment = "请把主标题改得更突出，并补充 3L 大容量这个卖点。";
  await page.getByPlaceholder("写下你的评论或修改要求…").fill(comment);
  await page.getByRole("button", { name: "保存记录", exact: true }).click();
  await page.getByText(comment, { exact: true }).waitFor();
  assert.equal(await frame.locator(".mira-annotation-pin").count(), 1, "The saved element should have one marker");
  await page.screenshot({ path: `${artifacts}browser-annotation.png`, fullPage: true, animations: "disabled" });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByText(comment, { exact: true }).waitFor();
  assert.equal(await frame.locator(".mira-annotation-pin").count(), 1, "The marker should survive a reload");

  // The title is keyboard focusable; Enter/Space select it and Escape restores focus.
  await page.getByRole("button", { name: "标注页面", exact: true }).click();
  await frame.locator('html[data-mira-annotation-ready="true"]').waitFor();
  const keyboardTitle = frame.locator("#product-title");
  await keyboardTitle.focus();
  await keyboardTitle.press("Enter");
  await page.getByRole("dialog", { name: "添加页面标注", exact: true }).waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("dialog", { name: "添加页面标注", exact: true }).waitFor({ state: "detached" });
  await page.waitForFunction(() => document.querySelector("iframe")?.contentDocument?.activeElement?.id === "product-title");
  await keyboardTitle.press("Space");
  await page.getByRole("dialog", { name: "添加页面标注", exact: true }).waitFor();
  await page.getByRole("button", { name: "取消标注", exact: true }).click();
  await page.getByRole("button", { name: "退出标注", exact: true }).click();

  // Forward to a person within the shared browser-review Work.
  await page.getByTitle("发送给 Agent/Team").first().click();
  await page.getByLabel("标注转发目标", { exact: true }).selectOption("research");
  await page.getByRole("button", { name: "确认发送", exact: true }).click();
  await page.getByTestId("focused-work").waitFor();
  assert.equal(await page.getByTestId("work-session-id").textContent(), "mock-work-browser-review:research");
  await thread.getByText(/Mock 演示 · deepseek-reasoner（未调用真实模型）｜选品调研 收到你的第 1 轮消息/).waitFor();
  await page.getByText("目标：选品调研", { exact: true }).waitFor();
  await page.getByText("work-browser-review", { exact: true }).first().waitFor();
  await assertLatestReplyVisible(page, thread);
  assert.equal(await page.getByLabel("模型", { exact: true }).inputValue(), "deepseek-reasoner");

  // Model switching, multi-turn replies, and conditional auto-scroll use the same WorkSession.
  const reviewComposer = page.getByPlaceholder("继续这项工作，发给 选品调研：", { exact: true });
  await page.getByLabel("模型", { exact: true }).selectOption("deepseek-chat");
  await reviewComposer.fill("继续比较主流价格带。");
  await page.getByRole("button", { name: "发送消息", exact: true }).click();
  await thread.getByText(/Mock 演示 · deepseek-chat（未调用真实模型）｜选品调研 收到你的第 2 轮消息/).waitFor();
  await reviewComposer.fill("再把结论整理成三点。");
  await page.getByRole("button", { name: "发送消息", exact: true }).click();
  await thread.getByText(/Mock 演示 · deepseek-chat（未调用真实模型）｜选品调研 收到你的第 3 轮消息/).waitFor();
  assert.equal(await reviewComposer.inputValue(), "");
  await assertLatestReplyVisible(page, thread);
  await page.screenshot({ path: `${artifacts}chat-multi-agent.png`, fullPage: true, animations: "disabled" });

  const reviewViewport = thread.locator('xpath=ancestor::*[@data-radix-scroll-area-viewport]');
  await reviewViewport.evaluate((element) => { element.scrollTop = 0; });
  await reviewComposer.fill("我正在阅读历史，请不要自动滚到底。");
  await page.getByRole("button", { name: "发送消息", exact: true }).click();
  await thread.getByText(/收到你的第 4 轮消息/).waitFor();
  assert.ok(await reviewViewport.evaluate((element) => element.scrollTop) < 5, "Reading history should not be interrupted by auto-scroll");
  await reviewViewport.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await reviewComposer.fill("现在继续显示最新回复。");
  await page.getByRole("button", { name: "发送消息", exact: true }).click();
  await thread.getByText(/收到你的第 5 轮消息/).waitFor();
  await assertLatestReplyVisible(page, thread);

  // A Team changes only the execution session; the Work remains work-browser-review.
  await page.getByRole("button", { name: "In-browser", exact: true }).click();
  await page.getByRole("button", { name: "标注页面", exact: true }).click();
  await frame.locator('html[data-mira-annotation-ready="true"]').waitFor();
  await frame.locator("#product-subtitle").click();
  await page.getByPlaceholder("写下你的评论或修改要求…").fill("请团队一起检查卖点表达与页面落地。");
  await page.getByLabel("标注发送目标", { exact: true }).selectOption("commerce-team");
  await page.getByRole("button", { name: "保存并发送", exact: true }).click();
  await page.getByTestId("focused-work").waitFor();
  assert.equal(await page.getByTestId("work-session-id").textContent(), "mock-work-browser-review:commerce-team");
  await thread.getByText(/Mock 演示 · deepseek-chat（未调用真实模型）｜电商新品团队 收到你的第 1 轮消息/).waitFor();
  assert.match(await thread.textContent(), /安排团队/);
  await assertLatestReplyVisible(page, thread);

  // Activity is projected from real events, opens the same Work, and supports read state.
  await page.getByRole("button", { name: "动态", exact: true }).click();
  const forwardedEvent = page.locator("[data-event-key]").filter({ hasText: "电商新品团队 收到网页标注" });
  await forwardedEvent.click();
  assert.equal(await page.getByTestId("work-session-id").textContent(), "mock-work-browser-review:commerce-team");
  await page.getByRole("button", { name: "动态", exact: true }).click();
  await page.getByRole("button", { name: /全部标为已读/ }).click();
  await page.getByRole("button", { name: "全部已读", exact: true }).waitFor();
  assert.equal(await page.getByRole("button", { name: "全部已读", exact: true }).isDisabled(), true);

  // Existing Focused Work creation/resume/switch behavior remains intact.
  await page.getByRole("button", { name: "事项", exact: true }).click();
  await page.locator('[data-work-id="work-research"]').click();
  await page.getByTestId("focused-work").waitFor();
  const firstWorkSession = await page.getByTestId("work-session-id").textContent();
  assert.equal(firstWorkSession, "mock-work-research:research");
  const workComposer = page.getByPlaceholder("继续这项工作，发给 选品调研：", { exact: true });
  await workComposer.fill("请在 Focused Work 里继续确认首款方向。");
  await page.getByRole("button", { name: "发送消息", exact: true }).click();
  await thread.getByText(/Mock 演示 · deepseek-reasoner（未调用真实模型）｜选品调研 收到你的第 1 轮消息/).waitFor();
  await assertLatestReplyVisible(page, thread);
  await page.getByRole("button", { name: "返回工作清单", exact: true }).click();
  const researchRow = page.locator('[data-work-id="work-research"]');
  await researchRow.getByText("进行中", { exact: true }).waitFor();
  await researchRow.click();
  assert.equal(await page.getByTestId("work-session-id").textContent(), firstWorkSession);
  await thread.getByText("请在 Focused Work 里继续确认首款方向。", { exact: true }).waitFor();
  await page.getByLabel("Work 执行目标", { exact: true }).selectOption("product");
  await page.getByTestId("work-session-id").filter({ hasText: "mock-work-research:product" }).waitFor();
  assert.equal(await page.getByLabel("模型", { exact: true }).inputValue(), "kimi-k3.1-pro");
  const productComposer = page.getByPlaceholder("继续这项工作，发给 产品研发：", { exact: true });
  await productComposer.fill("请从产品角度补充落地建议。");
  await page.getByRole("button", { name: "发送消息", exact: true }).click();
  await thread.getByText(/Mock 演示 · kimi-k3.1-pro（未调用真实模型）｜产品研发 收到你的第 1 轮消息/).waitFor();
  await assertLatestReplyVisible(page, thread);
  await page.getByLabel("Work 执行目标", { exact: true }).selectOption("research");
  assert.equal(await page.getByTestId("work-session-id").textContent(), firstWorkSession);
  assert.equal(await page.getByLabel("模型", { exact: true }).inputValue(), "deepseek-reasoner", "Model should reset for the restored session");
  await thread.getByText("请在 Focused Work 里继续确认首款方向。", { exact: true }).waitFor();
  await page.screenshot({ path: `${artifacts}focused-work.png`, fullPage: true, animations: "disabled" });

  // createWork now enters Focused Work directly with the selected Team.
  await page.getByRole("button", { name: "返回工作清单", exact: true }).click();
  await page.getByRole("button", { name: "新建事项", exact: true }).click();
  const newGoal = "验证团队新品复盘工作流";
  await page.getByPlaceholder("例如：整理下周新品发布计划", { exact: true }).fill(newGoal);
  await page.getByLabel("事项执行目标", { exact: true }).selectOption("commerce-team");
  await page.getByRole("button", { name: "创建事项", exact: true }).click();
  await page.getByRole("heading", { name: newGoal, exact: true }).waitFor();
  assert.match(await page.getByTestId("work-session-id").textContent(), /:commerce-team$/);

  // Narrow screens retain target selection and the main Work flow.
  const narrow = await context.newPage();
  narrow.on("pageerror", (error) => pageErrors.push(error.message));
  await narrow.setViewportSize({ width: 320, height: 900 });
  await narrow.goto(baseURL, { waitUntil: "networkidle" });
  await narrow.getByLabel("会话目标", { exact: true }).selectOption("research");
  await narrow.getByPlaceholder("发消息给 选品调研", { exact: true }).waitFor();
  await narrow.getByLabel("会话目标", { exact: true }).selectOption("commerce-team");
  await narrow.getByPlaceholder("发消息给 电商新品团队", { exact: true }).waitFor();
  assert.ok(await narrow.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "320px layout should not overflow horizontally");
  await narrow.getByRole("button", { name: "事项", exact: true }).click();
  await narrow.locator('[data-work-id="work-research"]').click();
  await narrow.getByLabel("Work 执行目标", { exact: true }).selectOption("product");
  await narrow.getByTestId("work-session-id").filter({ hasText: "mock-work-research:product" }).waitFor();
  await narrow.setViewportSize({ width: 768, height: 960 });
  await narrow.getByRole("button", { name: "消息", exact: true }).click();
  const sidebar = narrow.locator("aside").filter({ has: narrow.getByPlaceholder("搜索消息") });
  await sidebar.getByRole("button").filter({ hasText: "产品研发" }).first().click();
  await narrow.getByRole("heading", { name: "产品研发", exact: true }).waitFor();
  assert.ok(await narrow.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "768px layout should not overflow horizontally");
  await narrow.close();

  // The same-origin iframe follows dark mode and reduced-motion preferences.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "消息", exact: true }).click();
  await page.getByRole("button", { name: "设置", exact: true }).click();
  await page.getByRole("button", { name: "深色", exact: true }).click();
  await page.getByRole("button", { name: "In-browser", exact: true }).click();
  await frame.locator("#product-title").waitFor();
  await page.waitForFunction(() => document.querySelector("iframe")?.contentDocument?.documentElement.classList.contains("dark") === true);
  assert.equal(await frame.locator("html").evaluate((element) => element.classList.contains("dark")), true, "Iframe should inherit workspace dark mode");
  const animationDuration = await frame.locator("body").evaluate((body) => {
    const element = document.createElement("div");
    element.className = "page-enter";
    body.appendChild(element);
    const duration = getComputedStyle(element).animationDuration;
    element.remove();
    return duration;
  });
  assert.ok(["1e-05s", "0.01ms"].includes(animationDuration), `Reduced motion should suppress animation, got ${animationDuration}`);

  assert.deepEqual(pageErrors, [], "The browser flows should not produce runtime errors");
  console.log("PASS: mouse/keyboard annotations, shared Work forwarding, visible multi-turn replies, real Activity, Work resume/create, narrow targets, dark/reduced motion");
  console.log(`Screenshots: ${artifacts}browser-annotation.png, ${artifacts}chat-multi-agent.png, ${artifacts}focused-work.png`);
} catch (error) {
  await page.screenshot({ path: `${artifacts}browser-test-failure.png`, fullPage: true, animations: "disabled" }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
