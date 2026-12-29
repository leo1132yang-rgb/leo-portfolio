const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    for (const width of [1440, 390, 320, 820]) {
      const phone = width < 768;
      const height = width === 320 ? 680 : phone ? 844 : 900;
      const p = await browser.newPage({
        viewport: { width, height },
        hasTouch: phone,
        isMobile: phone,
        locale: "zh-CN",
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(7500);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.url());
      });
      const button = (name) => p.getByRole("button", { name, exact: true });
      const click = (locator) => (phone ? locator.tap() : locator.click());
      const swipe = async (y) => {
        const x = Math.round(0.84 * width);
        if (!phone) {
          await p.mouse.move(x, y);
          await p.mouse.down();
          await p.mouse.move(x - 150, y, { steps: 6 });
          return p.mouse.up();
        }
        const touch = await p.context().newCDPSession(p);
        for (const [type, dx] of [
          ["touchStart", 0],
          ["touchMove", 30],
          ["touchMove", 130],
          ["touchEnd", null],
        ]) {
          await touch.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: dx === null ? [] : [{ x: x - dx, y }],
          });
        }
        await touch.detach();
      };
      await p.goto(base + "/");
      await p.waitForTimeout(680);
      const cover = await p.locator('#home').boundingBox();
      // Swipe the actual photograph, above the buttons along its bottom edge.
      await swipe(Math.round(cover.height * .76));
      await p.locator("#home[data-scene=maldives]").waitFor();
      if (!phone) {
        await p.locator("#home button[aria-pressed=true]").first().press("ArrowRight");
        await p.locator("#home[data-scene=pattaya]").waitFor();
      }
      if (phone) {
        const picks = p.locator("#featured");
        await click(picks.getByRole("button", { name: "网络运营平台", exact: true }));
        await picks.locator('a[href*="featured=workspace"]').waitFor();
      }
      if (phone) {
        await click(p.locator('#featured a[href="/projects"]'));
        await p.waitForURL("**/projects");
        await p.waitForTimeout(1200);
      } else {
        await p.goto(base + "/projects");
        await p.waitForTimeout(650);
      }
      const open = button("沉浸浏览"),
        dialog = p.getByRole("dialog", { name: "沉浸浏览" });
      const shot = async (name) => {
        await p.waitForTimeout(500);
        assert(
          await dialog.evaluate(
            (el) => el.scrollWidth <= innerWidth + 1 && el.scrollHeight <= innerHeight + 1,
          ),
          "Dialog overflows at " + width,
        );
        if (process.env.OUTPUT_DIR)
          await p.screenshot({
            path: process.env.OUTPUT_DIR + "/" + width + "-" + name + ".jpg",
            quality: 88,
          });
      };
      await click(open);
      await shot("all");
      assert.equal(await dialog.locator("button[aria-pressed]").count(), 12);
      await dialog.locator('[data-current=true][data-image="brand-strategy"]').waitFor();
      await swipe(Math.round(height * 0.32));
      await dialog.locator('[data-current=true][data-image="integrated-marketing"]').waitFor();
      await p.keyboard.press("ArrowRight");
      await dialog.locator('[data-current=true][data-image="user-operations"]').waitFor();
      await p.keyboard.press("ArrowRight");
      await dialog.locator('[data-current=true][data-image="identity"]').waitFor();
      await p.keyboard.press("ArrowRight");
      await dialog.locator('[data-current=true][data-image="brand-events"]').waitFor();
      await p.keyboard.press("ArrowRight");
      await dialog.locator('[data-current=true][data-image="poster-design"]').waitFor();
      await shot("poster");
      await p.keyboard.press("End");
      await dialog.locator('[data-current=true][data-image="articles"]').waitFor();
      await shot("articles");
      await click(dialog.getByRole("button", { name: "摄影", exact: true }));
      await dialog.locator('[data-current=true][data-image="photography"]').waitFor();
      await p.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await click(button("影像与写作"));
      // Record the scroll position only once the opener is in view.
      if (phone)
        await p
          .locator("#projects")
          .evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "start" }));
      const before = await p.evaluate(() => scrollY);
      await click(open);
      assert.equal(await dialog.locator("button[aria-pressed]").count(), 3);
      await click(button("下一件作品"));
      await shot("photo");
      await click(dialog.getByRole("link", { name: "进入项目" }));
      await p.waitForURL("**/projects/photography");
      await click(p.locator(phone ? "header.site-nav" : "main header").getByRole("link", { name: "返回项目作品" }).first());
      await dialog.locator('[data-current=true][data-image="photography"]').waitFor();
      await click(button("关闭沉浸浏览"));
      await p.waitForTimeout(480);
      assert(
        Math.abs((await p.evaluate(() => scrollY)) - before) < 12,
        "Closing focus view should preserve scroll",
      );
      assert.equal(await button("影像与写作").getAttribute("aria-pressed"), "true");
      assert.deepEqual(errors, []);
      console.log(width, "cover drag, keyboard, focus view, filtered project return passed");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
