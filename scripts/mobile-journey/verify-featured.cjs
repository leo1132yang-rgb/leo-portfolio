const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
(async () => {
  const base = process.env.TEST_URL || "http://127.0.0.1:3000";
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 850 } });
    p.setDefaultTimeout(7000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base);
    const selection = p.locator("#projects a[data-on]");
    assert.equal(await selection.count(), 6);
    for (const slug of ["workspace", "dinner", "silk", "harbour", "journal", "luanfeng"]) {
      const feature = p.locator('#projects a[data-on][href*="featured=' + slug + '"]');
      await feature.focus();
      await feature.click();
      await p.waitForURL((u) => u.searchParams.get("featured") === slug);
      if (["harbour", "silk"].includes(slug)) {
        await p.getByRole("button", { name: "关闭视频", exact: true }).click();
      } else {
        if (slug === "journal") {
          await p.locator("main ol a").first().click();
          await p.getByRole("link", { name: "返回写作", exact: true }).first().click();
        }
        await p.locator("main header").getByRole("link", { name: "返回首页精选" }).click();
      }
      await p.waitForURL((u) => u.pathname === "/" && u.hash === "#projects");
      await p.waitForTimeout(550);
      assert.equal(await feature.getAttribute("data-on"), "true", slug + " lost");
      assert(
        await feature.evaluate(
          (el) => el.getBoundingClientRect().bottom < innerHeight + 18 && el.getBoundingClientRect().top > 50,
        ),
        slug + " not visible",
      );
      console.log("PASS featured", slug);
    }
    await p.locator("#projects a[data-art]").click();
    await p.waitForURL("**/projects/brand-strategy/luanfeng?featured=luanfeng");
    await p.goBack();
    await p.waitForTimeout(550);
    assert.equal(await p.locator("#projects a[data-on=true] h3").innerText(), "吾往 · 鸾凤和鸣");
    await p.goto(base + "/projects/identity/wujian");
    await p.locator('main header a[href="/projects/identity#wujian"]').waitFor();
    await p.goto(base + "/projects/videos#film-hong-kong");
    await p.getByRole("button", { name: "关闭视频" }).click();
    assert.equal(new URL(p.url()).hash, "#personal");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
