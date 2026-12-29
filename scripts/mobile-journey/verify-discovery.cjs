// Run against a local pnpm start. Same environment variables as verify-portfolio.cjs.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";

async function verify(page, phone) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (el) => (phone ? el.tap() : el.click());
  const dialog = page.getByRole("dialog");
  const search = dialog.getByRole("textbox");
  const result = dialog.locator("a[data-selected=true]");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(12000);
  await page.goto(base);
  await click(button("看原片 · 花莲"));
  const canvas = dialog.locator("[data-zoom]");
  await canvas.locator("img[data-loaded]").first().waitFor();
  await click(canvas.locator("button"));
  await dialog.locator('[data-zoom="true"]').waitFor();
  if (!phone) {
    const rect = await canvas.boundingBox();
    const start = await canvas.evaluate((el) => el.scrollLeft);
    await page.mouse.move(rect.x + 80, rect.y + 80);
    await page.mouse.down();
    await page.mouse.move(rect.x + 180, rect.y + 80, { steps: 6 });
    await page.mouse.up();
    assert.equal(await canvas.getAttribute("data-zoom"), "true");
    assert.ok((await canvas.evaluate((el) => el.scrollLeft)) < start - 20);
  }
  await click(dialog.getByRole("button", { name: "下一张", exact: true }));
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  assert.equal(await page.locator("#home").getAttribute("data-scene"), "maldives");

  if (phone) await click(button("搜索作品"));
  else await page.keyboard.press("Control+k");
  await result.waitFor();
  const links = await dialog.locator("a[data-selected]").evaluateAll((nodes) => nodes.map((n) => n.href));
  assert.equal(new Set(links).size, links.length);
  for (const [term, path] of [
    ["AI", "/projects/ai-lab"],
    ["光谱取色", "/projects/ai-lab/palette"],
    ["雾间", "/projects/identity/wujian"],
    ["鸾凤和鸣", "/projects/brand-strategy/luanfeng"],
    ["鸾凤和鸣系列短片","/projects/videos#film-luanfeng"],
    ["瑶台信","/projects/brand-strategy/luanfeng"],
    ["国博", "/projects/brand-strategy/zhai-crown"],
    ["整合营销", "/projects/integrated-marketing"],
    ["用户运营", "/projects/user-operations"],
    ["MVP Coffee", "/projects/user-operations"],
    ["核销", "/projects/user-operations"],
    ["换个问法", "/projects/user-operations"],
    ["iPhone Duo", "/projects/integrated-marketing"],
    ["苔时试香回访", "/projects/user-operations/moss"],
    ["七点的海旁", "/projects/content/slope"],
    ["青海湖", "/projects/photography#photo-pw-01"],
    ["吃饭以前", "/projects/articles#before-dinner"],
    ["虎跳峡", "/projects/photography#photo-pw-26"],
    ["年会", "/cases/annual-dinner"],
    ["润田", "/projects/videos#film-runtian"],
    ["Runtian", "/projects/videos#film-runtian"],
    ["Futu", "/cases/futu"],
  ]) {
    await search.fill(term);
    assert.equal(await result.getAttribute("href"), path);
  }
  await search.press("Enter");
  await page.waitForURL("**/cases/futu");
  await click(button("活动目录"));
  await dialog.locator("a[aria-current=page]").waitFor();
  assert.equal(await dialog.locator("a[data-selected]").count(), 6);
  await click(dialog.locator('a[data-selected][href="/cases/okx"]'));
  await page.waitForURL("**/cases/okx");
  if (phone) await click(button("打开探索导航"));
  await click(button("EN"));
  if (phone) await click(button("Close navigation"));
  await click(button("Search work"));
  await search.fill("香港印象");
  await result.waitFor();
  await search.press("Enter");
  await page.waitForURL("**/projects/videos#film-hong-kong");
  await dialog.locator("video").waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  if (phone) await click(button("Open explore navigation"));
  await click(button("CN"));
  if (phone) await click(button("关闭导航"));
  await click(button("搜索作品"));
  await search.fill("青海湖");
  await result.waitFor();
  await search.press("Enter");
  await page.waitForURL("**/projects/photography#photo-pw-01");
  await page.waitForFunction(() => {
    const target = document.getElementById("photo-pw-01");
    const header = document.querySelector("header.site-nav");
    const toolbar = document.querySelector("[data-photo-toolbar]");
    if (!target || !header || !toolbar) return false;
    const toolbarRect=toolbar.getBoundingClientRect();
    const gap = target.getBoundingClientRect().top - toolbarRect.bottom;
    return Math.abs(toolbarRect.top-header.getBoundingClientRect().bottom)<2 && gap >= 0 && gap <= 12;
  });
  await page.goto(base + (phone ? "/#projects" : "/projects"));
  const cards = page.locator(".projects-gallery__card");
  await cards.last().waitFor();
  await page.waitForFunction(
    () =>
      document.querySelector("header.site-nav") &&
      document.querySelectorAll(".projects-gallery__card").length === 12,
  );
  await cards.last().evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  if (!phone) await click(button("列表视图"));
  await click(button("画廊视图"));
  await click(page.locator(".projects-gallery__filters").getByRole("button", { name: "影像与写作", exact: true }));
  await page.waitForFunction(() => {
    const items = document.querySelectorAll(".projects-gallery__card");
    const toolbar = document.querySelector(".projects-gallery__filters").getBoundingClientRect();
    return (
      items.length === 3 &&
      toolbar.top > 0 &&
      items[0].getBoundingClientRect().top >= toolbar.bottom &&
      items[0].getBoundingClientRect().top < innerHeight
    );
  });
  assert.equal(await cards.last().getAttribute("href"), "/projects/articles");
  assert.deepEqual(errors, []);
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  try {
    const sizes = process.argv.slice(2);
    for (const size of sizes.length ? sizes : ["1440x900", "390x844", "320x720"]) {
      const [width, height] = size.split("x").map(Number),
        phone = width < 768;
      const page = await browser.newPage({
        viewport: { width, height },
        isMobile: phone,
        hasTouch: phone,
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      await verify(page, phone);
      await page.close();
      console.log("PASS", size, "cover viewer, work search, case navigation and filters");
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
