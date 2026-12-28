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
    await p.goto(base + "/#projects");
    const work = p.locator("#projects[data-mobile-chapter]");
    await work.waitFor();
    await pause();
    await fit(work.locator(".projects-gallery__filters button"));
    await btn("视觉与创意").tap();
    await pause();
    const offset = async () => (await work.boundingBox()).y - (await p.locator("header.site-nav").boundingBox()).height;
    const before = await offset();
    for (const orientation of [true, false]) {
      await turn(orientation);
      assert.equal(await work.locator("[data-filter]").getAttribute("data-filter"), "design");
      const after = await offset();
      assert(Math.abs(after - before) < 10, "chapter shift " + before + " -> " + after);
    }
    await work.locator('[aria-controls="contents-identity"]').tap();
    await pause();
    await turn(true);
    assert.equal(await work.locator('[aria-controls="contents-identity"]').getAttribute("aria-expanded"), "true");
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
    await btn("EN").tap();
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
