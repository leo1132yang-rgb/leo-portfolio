// Run against a local production build to test touch input and native page snapshots.
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const site = process.env.TEST_URL || "http://127.0.0.1:3000";

async function check(browser, width) {
  const mobile = width < 768;
  const reduced = width === 320;
  const page = await browser.newPage({
    viewport: { width, height: mobile ? 844 : 900 },
    locale: "zh-CN", hasTouch: mobile, isMobile: mobile,
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(8000);
  const click = async (selector) => {
    const target = page.locator(selector).first();
    if (mobile) await target.tap();
    else await target.click();
  };
  const settle = async () => {
    await page.waitForTimeout(560);
    assert.equal(await page.locator('html[data-turn], [style*="view-transition-name"]').count(), 0);
  };

  try {
    await page.goto(site + (mobile ? "/#featured" : "/#projects"));
    await settle();
    if (mobile) {
      const link = page.locator("#featured a[href*='featured=']");
      const point = await link.boundingBox();
      const client = await page.context().newCDPSession(page);
      const swipe = async (distance, cancel) => {
        const send = (type, delta) => client.send("Input.dispatchTouchEvent", {
          type, touchPoints: delta == null ? [] : [{ x: 215 - delta, y: Math.round(point.y + 64) }],
        });
        await send("touchStart", 0);
        await send("touchMove", distance / 2);
        await send("touchMove", distance);
        await page.waitForTimeout(60);
        const x = await link.locator('img[data-on="true"]').evaluate((img) =>
          new DOMMatrix(getComputedStyle(img).transform).m41);
        assert(Math.abs(x - (reduced ? 0 : -distance)) < 2, "image offset " + x);
        await send(cancel ? "touchCancel" : "touchEnd");
        await page.waitForTimeout(340);
        assert.equal(await page.locator("[data-drag]").count(), 0);
      };
      await swipe(25, false);
      assert.match(await link.getAttribute("href"), /luanfeng/);
      await swipe(125, true);
      assert.match(await link.getAttribute("href"), /luanfeng/);
      await swipe(125, false);
      assert.match(await link.getAttribute("href"), /workspace/);
      await click('#featured [aria-label="上一件精选"]');
      await settle();
      const startY = await page.evaluate(() => scrollY);
      for (const dy of [0, 30, 80, 150]) {
        await client.send("Input.dispatchTouchEvent", {
          type: dy ? "touchMove" : "touchStart",
          touchPoints: [{ x: 150 + dy / 3, y: Math.round(point.y + 187) - dy }],
        });
        await page.waitForTimeout(35);
      }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await settle();
      assert(await page.evaluate(() => scrollY) > startY + 60, "vertical pan stays native");
      assert.match(await link.getAttribute("href"), /luanfeng/);
      assert.equal(new URL(page.url()).pathname, "/");
    } else {
      const rows = page.locator("#projects a[data-on]");
      await rows.nth(2).focus();
      await rows.nth(1).focus();
      await rows.first().focus();
      assert.match(await page.locator("[data-print]").getAttribute("href"), /luanfeng/);
    }
    await page.goto(site + "/projects");
    await settle();
    const toggle = '[aria-controls="contents-identity"]';
    const item = "#contents-identity a:first-of-type";
    await click(toggle);
    await settle();
    const before = (await page.locator(item).boundingBox()).y;
    const supported = await page.evaluate(() => {
      if (!document.startViewTransition) return false;
      const start = document.startViewTransition.bind(document);
      window.shots = [];
      document.startViewTransition = (callback) => {
        const turn = start(callback);
        turn.ready.then(() => {
          window.shots.push(document.querySelector("#contents-identity a")?.getBoundingClientRect().top ?? null);
        }, () => {});
        return turn;
      };
      return true;
    });
    await click(item);
    await page.waitForURL("**/projects/identity/wujian?from=directory");
    await settle();
    await click(mobile ? "header.site-nav a[data-turn=back]" : "main header a[data-turn=back]");
    await page.waitForURL("**/projects");
    await settle();
    const after = (await page.locator(item).boundingBox()).y;
    assert(Math.abs(after - before) < 10, "directory location " + before + " -> " + after);
    if (supported) {
      const shots = await page.evaluate(() => window.shots);
      if (mobile || reduced) assert.deepEqual(shots, []);
      else assert(shots.at(-1) != null && Math.abs(shots.at(-1) - after) < 10, "snapshot " + shots);
    }
    await click(toggle);
    await settle();
    await page.locator(item).waitFor({ state: "hidden" });
    assert.deepEqual(errors, []);
    console.log("PASS", width, "selection, directory, transition and return");
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    for (const width of [390, 1440, 320, 820]) await check(browser, width);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
