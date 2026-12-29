// Run against pnpm start with Playwright. TEST_URL, CHROME_PATH, PLAYWRIGHT_MODULE and OUTPUT_DIR are optional.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const url = process.env.TEST_URL || "http://127.0.0.1:3000",
  output = process.env.OUTPUT_DIR;
const sizes = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  try {
    for (const size of sizes.length ? sizes : ["1440x900", "390x844", "320x720"]) {
      const [width, height] = size.split("x").map(Number);
      const phone = width < 768;
      const ctx = await browser.newContext({
        viewport: { width, height },
        locale: "zh-CN",
        hasTouch: phone,
        isMobile: phone,
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      const p = await ctx.newPage();
      p.setDefaultTimeout(16000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
      p.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(url)) errors.push([r.status(), r.url()]);
      });
      const wait = (n) => p.waitForTimeout(n);
      const click = async (loc) => (phone ? loc.tap() : loc.click());
      const btn = (n) => p.getByRole("button", { name: n, exact: true }),
        link = (n) => p.getByRole("link", { name: n, exact: true });
      const shot = async (name) => {
        await wait(380);
        const dims = await p.evaluate(() => [
          document.documentElement.scrollWidth,
          innerWidth,
          Math.round(scrollY),
        ]);
        if (output) await p.screenshot({ path: output + "/" + size + "-" + name + ".jpg", quality: 88 });
        assert(dims[0] <= dims[1] + 1, name + " overflow " + dims);
      };
      const goto = async (path) => {
        await p.goto(url + path, { waitUntil: "domcontentloaded", timeout: 60000 });
        await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
        await p.locator("h1").first().waitFor();
        await wait(500);
      };
      const y = () => p.evaluate(() => scrollY);
      const reveal = async (locator) => {
        await locator.evaluate((e) => e.scrollIntoView({ behavior: "instant", block: "center" }));
        await wait(250);
      };
      try {
        await goto("/");
        await wait(920);
        await shot("home");
        assert.equal(await p.locator("main").count(), 1);
        await click(btn("下一张"));
        await wait(620);
        await shot("pattaya");
        assert.equal(await y(), 0, "next photo must be clickable in place");
        await click(btn("下一张"));
        await wait(620);
        await shot("lake");
        await click(btn("下一张"));
        await wait(620);
        await shot("coast");
        if (phone) await click(btn("打开探索导航"));
        await click(btn("EN"));
        if (phone) await click(btn("Close navigation"));
        await click(btn("Next photo"));
        await wait(640);
        await shot("en");
        if (phone) await click(btn("Open explore navigation"));
        await click(btn("CN"));
        if (phone) await click(btn("关闭导航"));
        await wait(100);
        if (phone) {
          await click(btn("打开探索导航"));
          await shot("drawer");
          await click(p.getByRole("dialog").getByRole("link", { name: /个人履历/ }));
          await wait(1150);
          assert.equal(new URL(p.url()).pathname, "/profile");
          assert.equal(await y(), 0, "profile position");
        } else {
          await click(link("向下探索"));
          await wait(1100);
          await shot("selected");
          await click(p.locator('header.site-nav a[href="/profile"]'));
        }
        await p.locator("#timeline").waitFor();
        assert.equal(await p.locator("[data-timeline-entry]").count(), 7);
        const portrait = p.getByRole("img", { name: "李阳，个人肖像" });
        await portrait.evaluate((image) => image.decode());
        assert.equal(await p.locator('img[src*="camera-grip"],[data-shooting]').count(), 0);
        const reduced = await p.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
        const sky = p.locator("[data-profile-background]");
        await p.locator("[data-profile-background][data-particles]").waitFor();
        assert.equal(await sky.getAttribute("data-running"), String(!reduced));
        assert(
          await sky.locator("canvas").evaluate(
            (c) =>
              c.width > 0 &&
              c.height > 0 &&
              c
                .getContext("2d")
                .getImageData(0, 0, c.width, c.height)
                .data.some((n, i) => i % 4 === 3 && n > 0),
          ),
        );
        await shot("profile");
        await click(p.locator("#coordinate-01 summary"));
        await p.locator("#coordinate-01 details[open]").waitFor();
        await wait(960);
        await click(btn("切换时间顺序"));
        assert.equal(await p.locator("[data-timeline-entry]").first().getAttribute("id"), "coordinate-01");
        await click(p.locator("#coordinate-02 summary"));
        await p.locator("#coordinate-02 details[open]").waitFor();
        await shot("open");
        await click(p.locator('header.site-nav a[href="/projects"]'));
        await wait(1000);
        const work = p.locator(phone ? "#projects" : "main");
        await work.locator(".projects-gallery__filters").waitFor();
        console.log(size, "work page", p.url(), await y());
        for (const [n, count] of Object.entries({ 全部: 12, 品牌策略与运营: 3, 视觉与创意: 3, "数字化与 AI": 3, 影像与写作: 3 })) {
          await click(work.getByRole("button", { name: n, exact: true }));
          await wait(120);
          assert.equal(await work.locator(".projects-gallery__card").count(), count);
        }
        if (!phone) await click(btn("列表视图"));
        await shot("list");
        const article = work.locator('a[href="/projects/articles"]');
        await reveal(article);
        const before = await y();
        await click(article);
        await p.waitForURL("**/projects/articles");
        await shot("writing");
        assert.equal(await p.locator("main ol a").count(), 9);
        await click(phone ? p.locator("header.site-nav [data-turn=back]") : link("返回项目作品"));
        await p.waitForURL(phone ? "**/projects?group=stories" : "**/projects");
        await wait(750);
        const after = await y();
        console.log(size, "return", before, after, JSON.stringify(errors));
        assert.equal(await work.locator("[data-layout=list]").count(), 1);
        assert.equal(await btn("影像与写作").getAttribute("aria-pressed"), "true");
        assert(Math.abs(after - before) < 10, "return scroll " + before + " vs " + after);
        if (phone) assert.equal(await p.locator("#timeline").count(), 0);
        await click(btn("画廊视图"));
        await click(btn("影像与写作"));
        await wait(450);
        const gallery = work.locator('a[href="/projects/photography"]');
        await reveal(gallery);
        const scroll = await y();
        await click(gallery);
        await p.waitForURL("**/projects/photography");
        await shot("photos");
        assert.equal(await p.locator("main article").count(), 9);
        await click(p.locator("main article button").first());
        await p.keyboard.press("ArrowRight");
        await shot("lightbox");
        assert.match(await p.getByRole("dialog").innerText(), /青海湖/);
        await p.keyboard.press("Escape");
        await p.goBack();
        await work.locator(".projects-gallery__filters").waitFor();
        await wait(700);
        assert.equal(await btn("影像与写作").getAttribute("aria-pressed"), "true");
        assert(Math.abs(scroll - (await y())) < 10, "back scroll " + scroll + " vs " + (await y()));
        if (phone) await click(btn("打开探索导航"));
        await click(btn("EN"));
        if (phone) await click(btn("Close navigation"));
        await shot("englishwork");
        await click(btn("All"));
        await shot("all");
        assert.equal(await p.locator("canvas,.leo-room").count(), 0);
        assert.deepEqual(errors, []);
        console.log("PASS", size);
      } catch (e) {
        console.log("FAIL", p.url(), errors, (await p.locator("body").innerText()).slice(0, 270));
        if (output) await p.screenshot({ path: output + "/" + size + "-err.jpg" });
        throw e;
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
