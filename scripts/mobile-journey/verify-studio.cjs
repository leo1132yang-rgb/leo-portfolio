// Exercise the published build with the same Playwright setup as verify-portfolio.cjs.
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
const output = process.env.OUTPUT_DIR;
const routes = {
  identity: ["wujian", "slope", "moss"],
  content: ["slope", "wujian", "moss"],
  "ai-lab": ["palette", "shots", "archive"],
};

async function verify(browser, width, height) {
  const phone = width < 768;
  const ctx = await browser.newContext({
    viewport: { width, height },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: width === 320 ? "reduce" : "no-preference",
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const p = await ctx.newPage(),
    failures = [];
  p.on("pageerror", (err) => failures.push(err.message.slice(0, 160)));
  p.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(base)) failures.push([r.status(), r.url()]);
  });
  p.setDefaultTimeout(8500);
  const button = (name) => p.getByRole("button", { name, exact: true });
  const setLanguage = async code => {
    if (phone) await click(button(code === "EN" ? "打开探索导航" : "Open explore navigation"));
    await click(button(code));
    if (phone) await click(button(code === "EN" ? "Close navigation" : "关闭导航"));
  };
  const click = (loc) => (phone ? loc.tap() : loc.click());
  const go = async (path) => {
    const r = await p.goto(base + "/projects" + path);
    assert.equal(r.status(), 200, path);
    await p.locator("main h1").waitFor();
    await p.waitForTimeout(130);
  };
  async function check(label) {
    const over = await p.evaluate(() => {
      const nodes = [...document.querySelectorAll("main :is(h1,h2,p,button,a,input)")];
      return nodes
        .filter(
          (el) =>
            el.getBoundingClientRect().right > innerWidth + 2 && !el.closest("dialog, [data-poster-rail]"),
        )
        .map((el) => el.innerText?.slice(0, 40));
    });
    assert.deepEqual(over, [], label + " overflows");
    assert.deepEqual(failures, []);
    if (output) {
      await p.evaluate(async () => {
        await document.fonts.ready;
        document.getAnimations().forEach((anim) => {
          if (anim.effect.getTiming().iterations === 1 && anim.timeline === document.timeline) anim.finish();
        });
      });
      await p.screenshot({ path: output + "/" + width + "-" + label + ".jpg", quality: 81, fullPage: false });
    }
  }
  try {
    if (!phone) {
      await go("");
      await check("work");
      assert.deepEqual(
        await p
          .locator("[data-discipline] [data-layout]")
          .evaluateAll((els) => els.map((el) => el.childElementCount)),
        [3, 3, 3, 3],
      );
    }
    for (const [group, slugs] of Object.entries(routes)) {
      await go("/" + group);
      await check(group);
      for (const slug of slugs) {
        assert.equal(
          await p.locator("main #" + slug).getAttribute("href"),
          "/projects/" + group + "/" + slug,
        );
      }
      await click(p.locator("main #" + slugs[0]));
      for (const slug of slugs) {
        await p.waitForURL("**/projects/" + group + "/" + slug);
        await p.locator("main h1").waitFor();
        await p.waitForTimeout(390);
        await check(group + "-" + slug);
        if (slug === slugs[0]) {
          await click(button("专题目录"));
          const results = p.locator("dialog[open] [data-selected]");
          await results.first().waitFor();
          assert.deepEqual(
            await results.evaluateAll((els) => els.map((el) => el.getAttribute("href"))),
            slugs.map((name) => "/projects/" + group + "/" + name),
          );
          await p.keyboard.press("Escape");
        }
        if (group === "identity") {
          const rail = p.locator("[data-poster-rail]");
          assert(await rail.evaluate((el) => el.getBoundingClientRect().right <= innerWidth));
          if (phone) {
            if (await p.locator('[data-chapters] button[aria-expanded]').isVisible())
              await click(p.locator('[data-chapters] button[aria-expanded]'));
            await click(p.locator("main nav a[href='#campaign']"));
            await p.locator('a[href="#campaign"][aria-current="location"]').waitFor({ state: 'attached' });
            for (let i = 1; i <= 2; i++) {
              await click(button("下一张海报"));
              await p.waitForFunction((n) => {
                const node = document.querySelectorAll("[data-poster-rail] figure")[n];
                const rect = node.getBoundingClientRect();
                return rect.left >= 0 && rect.right <= innerWidth;
              }, i);
              await p.waitForTimeout(400);
            }
            if (await p.locator('[data-chapters] button[aria-expanded]').isVisible())
              await click(p.locator('[data-chapters] button[aria-expanded]'));
            await click(p.locator('main nav a[href="#marks"]'));
            await p.locator('a[href="#marks"][aria-current="location"]').waitFor({ state: 'attached' });
          }
          await click(button("反白"));
          assert.equal(await button("反白").getAttribute("aria-pressed"), "true");
          await click(button("网格"));
          await p.locator('[data-grid="true"]').waitFor();
          const download = p.waitForEvent("download");
          await click(button("下载 SVG ↓"));
          assert.equal((await download).suggestedFilename(), slug + "-lockup.svg");
          await click(p.getByRole("button", { name: /复制 #/ }).first());
          await p.locator("main [role=status]").filter({ hasText: "已复制" }).waitFor();
          await click(p.locator("main button[aria-label^='放大查看']").last());
          await p.locator("dialog[open]").waitFor();
          await p.keyboard.press("Escape");
          await p
            .locator('main a[href="/projects/content/' + slug + '"]')
            .first()
            .waitFor();
        } else if (group === "content") {
          if (slug === "slope") {
            await click(button("下一张"));
            await p.locator("main h2").filter({ hasText: "橘子" }).waitFor();
            await p.keyboard.press("ArrowRight");
            await p.locator("main h2").filter({ hasText: "多士" }).first().waitFor();
          } else if (slug === "moss") {
            await click(button("播放分镜"));
            await p.waitForFunction(() => document.querySelector("progress").value > 0);
            await click(button("暂停"));
            await click(button("下一张"));
            assert.equal(await p.locator("progress").evaluate((el) => el.value), 4);
          } else {
            assert.equal(await p.locator("article p").count(), 7);
          }
        } else if (slug === "palette") {
          await click(button("苔时"));
          await click(button("7"));
          await p.waitForFunction(
            () => document.querySelectorAll('main [aria-label^="复制 #"]').length === 7,
          );
          await p
            .locator("input[type=file]")
            .setInputFiles({ name: "no.txt", mimeType: "text/plain", buffer: Buffer.from("invalid") });
          await p.locator("main [role=alert]").waitFor();
          await p.locator("input[type=file]").setInputFiles("public/portfolio/studio/letter.webp");
          await p.locator('main a[download="leo-palette.svg"]').waitFor();
          await p.waitForFunction(
            () => document.querySelectorAll('main [aria-label^="复制 #"]').length === 7,
          );
        } else if (slug === "shots") {
          await click(button("润田"));
          await click(button("冷调柔光"));
          await click(button("8 s"));
          await p.locator("main input").fill("山景");
          const output = decodeURIComponent(await p.locator("main a[download]").getAttribute("href"));
          for (const word of ["润田", "山景", "06–08s", "冷灰"]) assert(output.includes(word));
          assert.equal(await p.locator("main li").count(), 4);
        } else {
          const field = p.getByRole("searchbox");
          await field.fill("zzzzxyz");
          await p.getByText(/没有匹配的资料/).waitFor();
          await click(button("苔时的受众"));
          assert.equal(
            await p.locator("main [aria-live] a").first().getAttribute("href"),
            "/projects/content/moss",
          );
        }
        await setLanguage("EN");
        await check(group + "-" + slug + "-en");
        await setLanguage("CN");
        if (slug !== slugs.at(-1)) await click(p.locator("main a[data-turn='next']:visible").first());
      }
      await click(p.locator((phone ? "header.site-nav" : "main header") + " a[href$='#" + slugs.at(-1) + "']"));
      await p.waitForURL("**/projects/" + group + "#" + slugs.at(-1));
      await p.waitForTimeout(470);
      assert(
        await p
          .locator("main #" + slugs.at(-1))
          .evaluate((el) => el.getBoundingClientRect().top < innerHeight),
      );
      console.log("PASS", width, group);
    }
    await go("/identity/moss");
    await click(p.locator('a[href="/projects/ai-lab/palette?brand=moss"]'));
    await p.waitForURL("**/projects/ai-lab/palette?brand=moss");
    await p.getByRole("button", { name: "苔时", pressed: true }).waitFor();
    await p.locator('main a[download="leo-palette.svg"]').waitFor();
    assert.deepEqual(failures, []);
  } catch (err) {
    console.error(p.url(), failures);
    throw err;
  } finally {
    await ctx.close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  try {
    const sizes = process.argv.slice(2);
    for (const size of sizes.length ? sizes : ["1440x900", "390x844", "320x720"])
      await verify(browser, ...size.split("x").map(Number));
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
