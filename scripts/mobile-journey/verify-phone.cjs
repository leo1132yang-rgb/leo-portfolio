// Run against a local production preview. Set ENGINE=webkit to repeat in WebKit.
const assert = require("node:assert/strict");
const engines = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const engine = process.env.ENGINE || "chromium";
const base = process.env.TEST_URL || "http://127.0.0.1:3000";

async function phone(browser, width, height) {
  const p = await browser.newPage({
    viewport: { width, height }, locale: "zh-CN", isMobile: true, hasTouch: true,
    reducedMotion: width === 320 ? "reduce" : "no-preference",
  });
  p.setDefaultTimeout(10000);
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  const btn = name => p.getByRole("button", {name, exact:true});
  const pause = () => p.waitForTimeout(550);
  const turn = async landscape => {
    await p.setViewportSize(landscape ? {width:height, height:width} : {width,height});
    await pause();
  };
  async function fit(locator) {
    assert(await locator.count() > 0);
    const off = await locator.evaluateAll(nodes => nodes.flatMap(n => {
      const r = n.getBoundingClientRect();
      if (r.width && (r.left < -1 || r.right > innerWidth + 1 || r.height < 43 ||
          r.width < 43 || n.scrollWidth > n.clientWidth + 2))
        return [[n.innerText, r.left, r.width, r.height, n.scrollWidth]];
      return [];
    }));
    assert.deepEqual(off, [], p.url() + " " + JSON.stringify(off));
  }
  try {
    await p.goto(base);
    await p.locator("#featured").waitFor();
    assert.equal(await p.locator("#timeline, #projects").count(), 0);
    await fit(p.locator('header.site-nav nav a:visible'));
    const allWork = p.locator('#home a[href="/projects"]');
    assert((await allWork.boundingBox()).y < height - 44, "Work is above the fold");
    await allWork.tap();
    const work = p.locator("#projects[data-filter]");
    await work.waitFor();
    await pause();
    await fit(work.locator(".projects-gallery__filters button"));
    assert.equal(await work.locator("[data-layout=list]").count(), 4);
    await btn("视觉与创意").tap();
    await pause();
    const offset = async () => (await work.boundingBox()).y;
    const before = await offset();
    for (const orientation of [true, false]) {
      await turn(orientation);
      assert.equal(await work.getAttribute("data-filter"), "design");
      const after = await offset();
      assert(Math.abs(after - before) < 10, "index shift " + before + " -> " + after);
    }
    const index = work.locator('[aria-controls="contents-identity"]');
    await index.tap({ position: { x: 20, y: 32 } });
    await pause();
    await turn(true);
    assert.equal(await index.getAttribute("aria-expanded"), "true");
    await turn(false);
    const link = work.locator("#contents-identity a").first();
    const at = (await link.boundingBox()).y;
    await link.tap();
    await p.waitForURL("**/projects/identity/wujian?from=directory");
    await p.locator('header.site-nav [data-turn=back]').tap();
    await p.waitForURL("**/projects?group=design");
    await pause();
    assert.equal(await work.getAttribute("data-filter"), "design");
    assert(Math.abs((await link.boundingBox()).y - at) < 10, "restored item");
    await p.goBack();
    await p.locator("#featured").waitFor();
    await p.locator('#home a[href="#featured"]').tap();
    await pause();
    const stories = p.locator('a[href="/projects?group=stories"]');
    await stories.evaluate(a => a.scrollIntoView({ behavior: "instant", block: "center" }));
    const start = (await stories.boundingBox()).y;
    await stories.tap();
    await p.locator('#projects[data-filter="stories"]').waitFor();
    await p.goBack();
    await stories.waitFor();
    await pause();
    assert(Math.abs((await stories.boundingBox()).y - start) < 10, "return to category, not earlier hash");
    await stories.tap();
    await p.locator('#projects[data-filter="stories"]').waitFor();
    await turn(true);
    await btn("打开探索导航").tap();
    await pause();
    assert(await p.locator("dialog[open]").evaluate(d => d.scrollHeight <= d.clientHeight + 2));
    await btn("联系我").tap();
    await pause();
    assert(await p.locator("dialog[open]").evaluate(d => d.scrollHeight <= d.clientHeight + 2));
    await btn("关闭名片").tap();
    await turn(false);
    await p.goto(base + "/projects/videos");
    await pause();
    assert.equal(await p.locator(".sound-toggle:visible").count(),0);
    await btn("打开探索导航").tap();
    const sound = btn("背景音乐");
    const enabled = await sound.getAttribute("aria-pressed");
    await sound.tap();
    assert.notEqual(await sound.getAttribute("aria-pressed"), enabled);
    await btn("关闭导航").tap();
    const menu = p.locator("main [role=group]").first().locator("button");
    assert.equal(await menu.count(),6);
    await fit(menu);
    await menu.last().tap();
    await p.locator('[data-series="personal"]').waitFor();
    assert.equal(await p.locator("main [data-film]").count(),3);
    await btn("打开探索导航").tap();
    await btn("EN").tap();
    await btn("Close navigation").tap();
    await p.locator("html[lang=en]").waitFor();
    await fit(menu);
    await btn("Search work").tap();
    const query = p.locator("dialog[open] input");
    await query.fill("Wuwang");
    await p.locator("dialog[open] a").first().waitFor();
    await btn("Close search").tap();
    await p.goto(base + "/projects/brand-strategy/luanfeng#jewellery");
    const bar = p.locator("[data-chapters]");
    await bar.waitFor();
    await pause();
    await turn(true);
    await bar.locator("[aria-expanded]").tap();
    await pause();
    assert(await bar.locator("[data-open=true]").evaluate(n=> n.getBoundingClientRect().bottom < innerHeight));
    await bar.locator("a").last().tap();
    await pause();
    assert.equal(await bar.locator("[aria-expanded]").getAttribute("aria-expanded"),"false");
    assert.deepEqual(errors, []);
    console.log("PASS",engine,width,height,"rotate, navigation, films, audio, search, chapters");
  } finally { await p.close(); }
}

(async () => {
  const browser = await engines[engine].launch({
    executablePath: engine === "chromium" ? process.env.CHROME_PATH : undefined,
  });
  try {
    for(const [width,height] of [[320,568],[390,844],[430,932]]) await phone(browser,width,height);
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode = 1; });
