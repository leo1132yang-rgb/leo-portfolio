// Use the same browser and local URL options as verify-portfolio.cjs.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const chapters = require("../../data/writing/before-dinner.json");
const site = process.env.TEST_URL || "http://127.0.0.1:3000";
const shelf = site + "/projects/articles";
const base = shelf + "/before-dinner/";

async function test(browser, width, height) {
  const mobile = width < 768;
  const p = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    reducedMotion: width === 320 ? "reduce" : "no-preference", locale: "zh-CN",
  });
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  p.on("response", r => { if (r.url().startsWith(site) && r.status() >= 400) errors.push(r.url()); });
  const button = name => p.getByRole("button", { name, exact: true });
  const link = name => p.getByRole("link", { name, exact: true });
  const click = el => mobile ? el.tap() : el.click();
  const settle = () => p.waitForTimeout(360);
  const chapter = async n => {
    await p.waitForURL(base + n + "*");
    await p.getByRole("heading", {name: chapters[n - 1].title, exact: true}).waitFor();
    await settle();
    const entries = await p.locator("article p[id]").allTextContents();
    assert.equal(entries.length, chapters[n - 1].paragraphs.length);
    entries.forEach((text, i) => assert.equal(text, chapters[n - 1].paragraphs[i]));
    assert(await p.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    assert.equal(await p.locator(".sound-toggle").count(), 0);
    assert(await p.locator("audio").evaluate(el => el.paused));
  };
  p.setDefaultTimeout(10000);
  try {
    await p.goto(shelf);
    await settle();
    assert.equal(await p.locator("main ol a").count(), 9);
    assert.equal(await p.locator('[id^="note-"]').count(), 0);
    await click(link("打开《吃饭以前》"));
    if (width !== 320) await p.locator('[data-opening="true"]').waitFor();
    await chapter(1);
    const current = () => p.locator("main [data-page]").getAttribute("data-page");
    const mark = () => p.evaluate(() => JSON.parse(localStorage.getItem("leo-reader:before-dinner")));
    assert.equal(await current(), "0");
    assert.equal(await p.locator("main [data-folio]:visible").count(), mobile ? 1 : 2);
    await click(button("下一页"));
    if (width !== 320) await p.locator("main [inert]").waitFor({state: "attached"});
    await p.locator("main [inert]").waitFor({state:"detached"});
    assert.equal(await current(), mobile ? "1" : "2");
    const saved = await mark();
    assert(saved.paragraph > 1 || saved.offset > 0);
    if (width === 320) assert(saved.offset > 0, "The small page starts in mid-paragraph");
    await click(link("返回写作"));
    await click(link("继续阅读"));
    await chapter(1);
    assert.equal(await current(), mobile ? "1" : "2");
    assert.deepEqual(await mark(), saved);
    if (mobile) {
      const cdp = await p.context().newCDPSession(p);
      for (const [type, x] of [["touchStart", 258], ["touchMove", 182], ["touchMove", 86], ["touchEnd", 0]]) {
        await cdp.send("Input.dispatchTouchEvent", { type, touchPoints:x ? [{x, y:310}] : [] });
      }
    } else await p.keyboard.press("ArrowRight");
    await settle();
    assert.equal(await current(), mobile ? "2" : "4");
    const readAt = await mark();
    await click(button("阅读设置"));
    await click(button("增大字号"));
    await click(button("关闭"));
    await settle();
    assert.deepEqual(await mark(), readAt);
    await p.keyboard.press("End");
    await click(button("下一章"));
    await chapter(2);
    await click(button("上一章"));
    await chapter(1);
    await button("下一章").waitFor();
    await p.keyboard.press("Home");
    await click(button("阅读设置"));
    await click(button("减小字号"));
    await click(button("滚动"));
    await click(button("关闭"));
    await p.locator('[data-mode="scroll"]').waitFor();
    await settle();
    await p.locator("#p-36").evaluate(el => el.scrollIntoView({behavior:"instant"}));
    await settle();
    await click(button("阅读设置"));
    await click(button("增大字号"));
    await click(button("夜间"));
    await click(button("关闭"));
    await settle();
    assert.equal(await p.locator('[data-night="true"]').count(), 1);
    const point = () => p.locator("#p-36").evaluate(el => el.getBoundingClientRect().top);
    assert((await point()) >= 45 && (await point()) < 180, "Changing size keeps the same paragraph");
    await click(link("返回写作"));
    await p.waitForURL(shelf);
    await click(link("继续阅读"));
    await chapter(1);
    assert((await point()) >= 40 && (await point()) < 200, "Restored paragraph at top of viewport");
    assert.equal(await p.locator('[data-night="true"]').count(), 1);
    await click(button("目录"));
    await click(p.getByRole("dialog").locator("a").nth(1));
    await chapter(2);
    assert(await p.evaluate(() => scrollY < 5));
    await click(button("阅读设置"));
    await click(button("米白"));
    await click(button("关闭"));
    for (let n = 3; n <= 9; n++) {
      await click(p.locator("main nav a").last());
      await chapter(n);
      assert(await p.evaluate(() => scrollY < 5), "New chapters start at the heading");
    }
    await p.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior:"instant" }));
    await settle();
    await click(p.locator("main nav a").last());
    await link("重新阅读").waitFor();
    await p.goto(shelf + "#note-pw-26");
    await p.waitForURL(site + "/projects/photography#photo-pw-26");
    await p.locator("#photo-pw-26 h2").waitFor();
    assert.deepEqual(errors, []);
    console.log("PASS", width, "all chapters, bookmarks, settings, completion and photo redirects");
  } catch (e) {
    console.error("Failed at", width, p.url(), errors);
    if (process.env.OUTPUT_DIR) await p.screenshot({ path: process.env.OUTPUT_DIR + "/reader-fail.jpg" });
    throw e;
  } finally { await p.close(); }
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  try {
    for (const size of [[1440, 900], [390, 844], [320, 640]]) await test(browser, ...size);
  } finally { await browser.close(); }
})();
