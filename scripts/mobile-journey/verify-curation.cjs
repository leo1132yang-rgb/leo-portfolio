// TEST_URL should point at the local preview. These paths are all read-only.
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const site = process.env.TEST_URL || "http://127.0.0.1:3000";

async function check(browser, width) {
  const phone = width < 768;
  const p = await browser.newPage({
    viewport: { width, height: phone ? 844 : 900 },
    locale: "zh-CN", hasTouch: phone, isMobile: phone,
    reducedMotion: width === 320 ? "reduce" : "no-preference",
  });
  p.setDefaultTimeout(11000);
  const issues = [];
  p.on("pageerror", (e) => issues.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(site)) issues.push(r.status() + " " + r.url());
  });
  const click = async (selector) => {
    const target = p.locator(selector).first();
    await (phone ? target.tap() : target.click());
  };
  const settle = async () => {
    await p.waitForTimeout(650);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), p.url());
  };
  try {
    await p.goto(site);
    await settle();
    await click('#home a[href^="#"]');
    await p.waitForTimeout(1000);
    // A scroll beneath a stationary pointer must not change the featured work.
    const first = phone ? "#featured a[href*='featured=']" : "#projects a[data-art]";
    assert.match(await p.locator(first).getAttribute("href"), /featured=luanfeng/);
    await click(first);
    await p.waitForURL("**/projects/brand-strategy/luanfeng?featured=luanfeng");
    await p.locator("#luanfeng h1").waitFor();
    assert.deepEqual(await p.locator("[data-chapter]").evaluateAll(nodes => nodes.map(x => x.id)),
      ["series-film", "jewellery", "market", "people", "position", "press", "launch"]);
    await click('a[href="/projects/platform?featured=workspace"]');
    await p.waitForURL("**/projects/platform?featured=workspace");
    await p.locator("main header details summary").waitFor();
    await click("main header details summary");
    await settle();
    const targets = await p.locator("main header details nav a").evaluateAll((links) =>
      links.map((a) => !!document.getElementById(a.hash.slice(1))));
    assert.deepEqual(targets, [true, true, true]);
    await settle();
    await click(phone ? "header.site-nav a[data-turn=back]" : "main header a[data-turn=back]");
    await p.waitForURL((u) => u.searchParams.get("selected") === "workspace");
    await settle();
    assert.match(await p.locator(first).getAttribute("href"), /featured=workspace/);

    await click("#working button:nth-child(3)");
    await click("#working-note a");
    await p.waitForURL((u) => u.searchParams.get("method")?.endsWith("-plan"));
    await settle();
    await click(phone ? "header.site-nav a[data-turn=back]" : "main header a[data-turn=back]");
    await p.waitForURL((u) => u.hash === "#working");
    await settle();
    assert.match(await p.locator('#working [aria-pressed="true"]').innerText(), /策划/);
    const top = (await p.locator("#working").boundingBox()).y;
    assert(top > 60 && top < 350, "notes landed at " + top);
    await click("#working button:nth-child(2)");
    await click("#working-note a");
    await p.getByRole("button", { name: "关闭视频", exact: true }).click();
    await p.waitForURL((u) => u.hash === "#working" && u.searchParams.get("note") === "story");

    for (const path of phone ? ["/#projects", "/projects"] : ["/projects"]) {
      await p.goto(site + path);
      await settle();
      const index = '[aria-controls="contents-identity"]';
      // A reload of the same history entry can already have the directory open.
      if (await p.locator(index).getAttribute("aria-expanded") === "false") await click(index);
      await settle();
      assert.equal(await p.locator(index).getAttribute("aria-expanded"), "true");
      const item = "#contents-identity a:first-of-type";
      assert.equal(await p.locator("#contents-identity a").count(), phone ? 4 : 3);
      const before = (await p.locator(item).boundingBox()).y;
      await click(item);
      await p.waitForURL("**/projects/identity/wujian?from=directory");
      await settle();
      if (phone && path === "/projects") {
        await p.goBack();
        await settle();
        assert.equal(await p.locator(index).getAttribute("aria-expanded"), "true");
        assert(Math.abs((await p.locator(item).boundingBox()).y - before) < 12, "browser Back moved the link");
        await click(item);
        await p.waitForURL("**/projects/identity/wujian?from=directory");
        await settle();
      }
      await click(phone ? "header.site-nav a[data-turn=back]" : "main header a[data-turn=back]");
      await p.waitForURL("**/projects");
      await settle();
      assert.equal(await p.locator(index).getAttribute("aria-expanded"), "true");
      const after = (await p.locator(item).boundingBox()).y;
      assert(Math.abs(after - before) < 12, path + " directory moved " + before + " to " + after);
    }
    await click('[aria-controls="contents-brand-strategy"]');
    await click('#contents-brand-strategy a[href*="/zhai-crown?"]');
    await p.waitForURL("**/projects/brand-strategy/zhai-crown?from=directory");
    await settle();
    const crown = await p.locator("#crown").boundingBox();
    assert(crown.y > 0 && crown.y < 200, "exhibition landed at " + crown.y);
    assert.deepEqual(issues, []);
    console.log(width, "featured order, case brief, notes, film return, directory and exhibition passed");
  } finally {
    await p.close();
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
