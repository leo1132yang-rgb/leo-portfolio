// Local smoke test of legacy chapter links, chapter offsets and returns across media.
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const site = process.env.TEST_URL || "http://127.0.0.1:3000";
const base = "/projects/brand-strategy";
const collection = base + "/luanfeng";
const crown = base + "/zhai-crown";

async function check(browser, width) {
  const mobile = width < 768;
  const page = await browser.newPage({
    viewport: {width,height: mobile ? 812 : 900}, locale:"zh-CN",
    isMobile: mobile, hasTouch: mobile, reducedMotion:width === 320 ? "reduce" : "no-preference",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.url().startsWith(site) && r.status() >= 400) errors.push(r.status()+" "+r.url()); });
  page.setDefaultTimeout(10000);
  const wait = () => page.waitForTimeout(800);
  const go = async (path) => {
    await page.goto(site + path,{waitUntil:"domcontentloaded"});
    await page.addStyleTag({content:"nextjs-portal {display:none!important}"});
  };
  const at = async path => {
    await page.waitForURL(site + path);
    await wait();
    assert.equal(await page.locator("main h1").count(),1);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page.url());
  };
  const click = async selector => {
    const element = page.locator(selector).first();
    await element.scrollIntoViewIfNeeded();
    await (mobile ? element.tap() : element.click());
  };
  const chapter = async id => {
    await page.locator("#" + id + "[data-chapter]").waitFor({state:"attached"});
    const menu = "[data-chapters] button[aria-expanded]";
    if (await page.locator(menu).isVisible()) {
      await click(menu);
      await page.locator(menu + '[aria-expanded="true"]').waitFor();
    }
    await click('[data-chapters] a[href="#' + id + '"]');
    await wait();
    await page.locator('[data-chapters] a[href="#'+ id +'"][aria-current="location"]').waitFor({state:"attached"});
    const gap = await page.evaluate(id => document.getElementById(id).getBoundingClientRect().top -
      document.querySelector("[data-chapters]").getBoundingClientRect().bottom, id);
    assert(gap >= -1 && gap < 64, id + " clearance " + gap);
  };
  try {
    await go(base+"?from=directory#crown");
    await at(crown+"?from=directory");
    await chapter("crown-study");
    await chapter("crown-archive");
    await go(base+"#series-film");
    await at(collection+"#series-film");
    assert((await page.locator("#series-film").boundingBox()).y < 210);
    await chapter("jewellery");
    await chapter("market");
    await chapter("series-film");
    await go(collection+"?featured=luanfeng");
    await at(collection+"?featured=luanfeng");
    await click("#related a");
    await at(crown+"?featured=luanfeng&via=luanfeng");
    await click(mobile ? "header.site-nav a[data-turn=back]" : "main header a[data-turn=back]");
    await at(collection+"?featured=luanfeng#related");
    assert((await page.locator("#related").boundingBox()).y < 240);
    assert.match(await page.locator(mobile ? "header.site-nav a[data-turn=back]" : "main header a[data-turn=back]").first().getAttribute("href"),/^\/\?selected=luanfeng#/);
    await go(crown);
    await click('#related a[href*="film-silk-road"]');
    await page.locator("dialog[open] video").waitFor();
    await page.keyboard.press("Escape");
    await at(crown+"#related");
    await go("/cases/annual-dinner");
    await click("#dinner-film");
    await page.locator("dialog[open] video").waitFor();
    await page.keyboard.press("Escape");
    await at("/cases/annual-dinner#dinner-film");
    const film = await page.locator("#dinner-film").boundingBox();
    assert(film.y >= 100 && film.y < 260,"dinner film y " + film.y);
    await go("/projects/videos#film-zhai-crown");
    await click('dialog[open] a[href*="/zhai-crown?via=clip-"]');
    await at(crown+"?via=clip-zhai-crown");
    await click(mobile ? "header.site-nav a[data-turn=back]" : "main header a[data-turn=back]");
    await at("/projects/videos#still-zhai-crown");
    const still = await page.locator("#still-zhai-crown").boundingBox();
    assert(still.y >= 105 && still.y < 320,"film list y " + still.y);
    await go("/projects/platform");
    await at("/projects/platform");
    await chapter("implementation");
    await click('#related a[href*="user-operations"]');
    await at("/projects/user-operations?via=platform");
    await click(mobile ? "header.site-nav a[data-turn=back]" : "main header a[data-turn=back]");
    await at("/projects/platform#related");
    assert.deepEqual(errors,[]);
    console.log("PASS",width,"legacy links, chapter clearance, related works, featured and film returns");
  } catch(e) {
    console.log(width,page.url(),errors);
    throw e;
  } finally { await page.close(); }
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const widths = process.argv.slice(2).map(Number);
  try {
    await Promise.all((widths.length ? widths : [320,390,1024,1440]).map(w=>check(browser,w)));
  } finally { await browser.close(); }
})();
