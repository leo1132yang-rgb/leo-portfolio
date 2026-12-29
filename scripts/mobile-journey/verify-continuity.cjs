// Check the specific entrances to a project as well as its canonical catalogue link.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    for (const width of [390, 1440, 820, 320]) {
      const mobile = width < 768;
      const p = await browser.newPage({
        viewport: { width, height: width === 320 ? 720 : 900 },
        locale: "zh-CN",
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(7000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      const choose = async (target) => (mobile ? target.tap() : target.click());
      const btn = (name) => p.getByRole("button", { name, exact: true });
      const settle = async () => {
        await p.waitForTimeout(600);
        assert(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          width + " overflow at " + p.url(),
        );
      };
      await p.goto(base);
      await settle();
      await choose(p.getByRole("link", { name: "向下探索" }));
      await p.waitForTimeout(1050);
      if (mobile) {
        assert.equal(new URL(p.url()).hash, "#featured");
        const pick = p.locator("#featured a[href*='featured=']");
        assert.match(await pick.getAttribute("href"), /featured=luanfeng/);
        await choose(pick);
        await choose(p.locator(mobile ? "header.site-nav" : "main header").getByRole("link", { name: "返回首页精选" }));
        await p.waitForURL((u) => u.pathname === "/" && u.hash === "#featured");
        await settle();
        const touch = await p.context().newCDPSession(p);
        const box = await pick.boundingBox();
        const swipe = async (type, x) =>
          touch.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: x === null ? [] : [{ x, y: box.y + 65 }],
          });
        await swipe("touchStart", 54);
        await swipe("touchMove", 112);
        await swipe("touchMove", 175);
        await swipe("touchEnd", null);
        await p.locator("#featured a[href*='featured=journal']").waitFor();
        await choose(btn("上一件精选"));
        assert.match(await pick.getAttribute("href"), /featured=harbour/);
        await choose(pick);
        await choose(btn("关闭视频"));
        await p.waitForURL((u) => u.pathname === "/" && u.hash === "#featured");
        await settle();
        assert.equal(await pick.locator("h3").innerText(), "香港印象");
        assert(Math.abs((await p.locator("#featured").boundingBox()).y - 64) < 10);
      } else {
        const items = p.locator("#projects a[data-on]");
        await items.first().focus();
        await p.keyboard.press("ArrowDown");
        assert.equal(await items.nth(1).getAttribute("data-on"), "true");
        await p.keyboard.press("End");
        assert.equal(await items.last().getAttribute("data-on"), "true");
      }
      console.log(width, "selected");
      await p.goto(base + ("/profile"));
      if (mobile) await p.reload();
      await settle();
      await p.locator("[data-profile-background][data-particles] canvas").waitFor();
      await choose(btn("切换时间顺序"));
      const record = p.locator("#coordinate-02");
      await choose(record.locator("summary"));
      const related = record.locator("a[href*='profile=02']");
      await settle();
      await related.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
      const before = (await related.boundingBox()).y;
      await choose(related);
      await p.waitForURL("**/projects/photography?profile=02");
      await settle();
      await choose(btn("缩略图"));
      await p.locator('[data-grid="true"]').waitFor();
      await p
        .locator("article")
        .nth(5)
        .evaluate((el) => el.scrollIntoView({ block: "start", behavior: "instant" }));
      await settle();
      await choose(btn("画册"));
      await settle();
      const trail = p.locator("header.site-nav a[data-turn=back]");
      assert.match(await trail.getAttribute("href"), /profile#coordinate-02/);
      await choose(trail);
      await related.waitFor();
      await settle();
      assert.equal(await p.locator("[data-timeline-entry]").first().getAttribute("id"), "coordinate-01");
      const after = (await related.boundingBox()).y;
      console.log(width, "profile", before, after);
      assert(Math.abs(after - before) < 14);
      await p.goto(base + "/projects");
      await settle();
      const groups = p.locator("[data-discipline]");
      assert.equal(await groups.count(), 4);
      if (mobile) {
        assert.equal(await p.locator("[data-layout=list]").count(), 4);
      } else {
        for (const group of await groups.all()) {
          const covers = await group
            .locator(".projects-gallery__card [data-cover]")
            .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().toJSON()));
          assert.equal(covers.length, 3);
          for (const [i, cover] of covers.entries()) {
            assert(cover.width > 0 && cover.height > 0);
            assert(Math.abs(cover.top - covers[0].top) < 1);
            assert(Math.abs(cover.width - covers[0].width) < 1);
            assert(Math.abs(cover.height - covers[0].height) < 1);
            if (i) assert(cover.left > covers[i - 1].right);
          }
        }
      }
      if (width === 390 || width === 1440) {
        await p.goto(base + "/projects/platform?featured=workspace");
        await settle();
        await choose(p.locator("main a[href^='/cases/wechat-system']"));
        await p.waitForURL("**/cases/wechat-system?featured=workspace");
        await settle();
        await choose(p.locator(mobile ? "header.site-nav a[data-turn=back]" : "main header a").first());
        await p.waitForURL("**/projects/platform?featured=workspace");
        await settle();
        await choose(p.locator(mobile ? "header.site-nav a[data-turn=back]" : "main header a").first());
        await p.waitForURL((u) => u.pathname === "/" && u.hash === (mobile ? "#featured" : "#projects"));
        await settle();
        assert.equal(
          await p.locator(mobile ? "#featured h3" : "#projects [data-on=true] h3").innerText(),
          "网络运营平台",
        );
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
