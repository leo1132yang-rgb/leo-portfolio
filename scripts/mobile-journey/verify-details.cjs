// Run with Playwright against a local pnpm start. Optional env as in verify-portfolio.cjs.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
const output = process.env.OUTPUT_DIR;
const routes = [
  ["platform", "projects/platform", 1],
  ["wechat", "cases/wechat-system", 0],
  ["events", "projects/brand-events", 0],
  ["okx", "cases/okx", 7],
  ["futu", "cases/futu", 7],
  ["slope", "cases/slope", 8],
  ["fold", "cases/fold", 8],
  ["moss", "cases/moss", 8],
  ["dinner", "cases/annual-dinner", 7],
  ["posters", "projects/poster-design", 6],
  ["ads", "projects/poster-design/event-ad-posters", 25],
  ["courses", "projects/poster-design/course-posters", 16],
  ["films", "projects/videos", 0],
  ["concept", "projects/videos/commercial", 0],
  ["photos", "projects/photography", 9],
  ["writing", "projects/articles", 0],
  ["cases", "cases", 0],
];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  const sizes = process.argv.slice(2);
  try {
    for (const size of sizes.length ? sizes : ["1440x900", "390x844"]) {
      const [width, height] = size.split("x").map(Number);
      const mobile = width < 768;
      const ctx = await browser.newContext({
        viewport: { width, height },
        locale: "zh-CN",
        hasTouch: mobile,
        isMobile: mobile,
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      const p = await ctx.newPage();
      p.setDefaultTimeout(9000);
      const errors = [];
      p.on("pageerror", (err) => errors.push(err.message.slice(0, 160)));
      p.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(base)) errors.push(r.status() + " " + r.url());
      });
      const btn = (name) => p.getByRole("button", { name, exact: true });
      const wait = (n) => p.waitForTimeout(n);
      const setLanguage = async code => {
        if (mobile) await click(btn(code === "EN" ? "打开探索导航" : "Open explore navigation"));
        await click(btn(code));
        if (mobile) await click(btn(code === "EN" ? "Close navigation" : "关闭导航"));
      };
      const click = async (target) => {
        await target.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
        await (mobile ? target.tap() : target.click());
      };
      const shot = async (name) => {
        await wait(output ? 520 : 120);
        const dims = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        if (output) await p.screenshot({ path: output + "/" + size + "-" + name + ".jpg", quality: 85 });
        assert(dims[0] <= dims[1] + 1, name + " overflow " + dims);
      };
      try {
        for (const [name, path, count] of routes) {
          console.log(size, name);
          await p.goto(base + "/" + path, { waitUntil: "domcontentloaded", timeout: 60000 });
          await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
          await p.locator("h1").first().waitFor();
          await wait(320);
          await shot(name);
          assert.equal(await p.locator("main h1").count(), 1);
          const events = ["annual-dinner", "okx", "futu", "slope", "fold", "moss"];
          if (name === "events" || name === "cases") {
            const scope = name === "events" ? p.locator('main nav[aria-label="活动案例"]') : p.locator("main");
            for (const slug of events)
              assert.equal(await scope.locator('a[href="/cases/' + slug + '"]').count(), 1);
          }
          if (name === "dinner" || events.includes(name)) {
            const i = events.indexOf(name === "dinner" ? "annual-dinner" : name);
            const links = p.locator('main nav[aria-label="切换活动"] a');
            assert.equal(await links.first().getAttribute("href"), "/cases/" + events[(i + 5) % 6]);
            assert.equal(await links.last().getAttribute("href"), "/cases/" + events[(i + 1) % 6]);
            assert.equal(
              await p.locator('main nav[aria-label="继续浏览"] a').first().getAttribute("href"),
              "/cases/" + events[(i + 1) % 6],
            );
          }
          if (events.includes(name)) {
            const order = name === "okx" ? [1, 5, 6, 3, 2, 4] : name === "futu" ? [1, 2, 3, 4, 5, 6] : null;
            if (await p.locator('[data-chapters] button[aria-expanded]').isVisible())
              await click(p.locator('[data-chapters] button[aria-expanded]'));
            await click(p.locator('main a[href="#journey"]'));
            await p.locator('main a[href="#journey"][aria-current="location"]').waitFor({ state: "attached" });
            const points = p.locator("#journey button[aria-pressed]");
            assert.equal(await points.count(), order ? 5 : 3);
            await click(points.last());
            assert.equal(await points.last().getAttribute("aria-pressed"), "true");
            await click(btn("下一站"));
            assert.equal(await points.first().getAttribute("aria-pressed"), "true");
            await click(btn("上一站"));
            assert.equal(await points.last().getAttribute("aria-pressed"), "true");
            await shot(name + "-tour");
            if (order) {
              await click(btn("查看原图"));
              const dialog = p.getByRole("dialog");
              await dialog.waitFor();
              assert.match(await dialog.innerText(), /空间与动线/);
              assert.match(await dialog.innerText(), /04\s+\/\s+06/);
              const board = dialog.locator("[data-zoom] img").last();
              await board.evaluate((el) => el.decode());
              assert.equal(
                await board.getAttribute("src"),
                "/projects/visual-materials/" + name.toUpperCase() + "/0" + order[3] + "_visual.png",
              );
              await click(dialog.locator("[data-zoom] button"));
              await dialog.locator('[data-zoom="true"]').waitFor();
              assert(
                await dialog.locator("[data-zoom]").evaluate((e) => e.scrollWidth >= 1055 && e.scrollTop > 0),
              );
              await p.keyboard.press("Escape");
              await dialog.waitFor({ state: "hidden" });
              const boards = p.locator("#materials ol button img");
              assert.deepEqual(
                await boards.evaluateAll((nodes) => nodes.map((n) => n.getAttribute("src"))),
                order.map((n) => "/portfolio/work/" + name + "-" + n + ".webp"),
              );
              if (await p.locator('[data-chapters] button[aria-expanded]').isVisible())
                await click(p.locator('[data-chapters] button[aria-expanded]'));
              await click(p.locator('main a[href="#materials"]'));
              await p.locator('main a[href="#materials"][aria-current="location"]').waitFor({ state: "attached" });
              await shot(name + "-index");
              await click(p.locator("#materials ol button").nth(1));
              await dialog.waitFor();
              assert.match(await dialog.innerText(), /背景与策略/);
              assert.equal(
                await board.getAttribute("src"),
                "/projects/visual-materials/" + name.toUpperCase() + "/0" + order[1] + "_visual.png",
              );
              await p.keyboard.press("ArrowRight");
              assert.match(await dialog.innerText(), /概念与主视觉/);
              await p.keyboard.press("Escape");
              await dialog.waitFor({ state: "hidden" });
            } else {
              await click(btn("查看原图"));
              const modal = p.getByRole("dialog");
              await modal.waitFor();
              const picture = modal.locator("[data-zoom] img").last();
              const basePath = "/portfolio/events/proposals/" + name + "/";
              assert.equal(await picture.getAttribute("src"), basePath + "04.jpg");
              await p.keyboard.press("Escape");
              await modal.waitFor({ state: "hidden" });
              if (await p.locator('[data-chapters] button[aria-expanded]').isVisible())
                await click(p.locator('[data-chapters] button[aria-expanded]'));
              await click(p.locator('main a[href="#proposal"]'));
              await p.locator('main a[href="#proposal"][aria-current="location"]').waitFor({ state: "attached" });
              await shot(name + "-boards");
              const pdf = p.locator("#proposal a[download]");
              assert.equal(await pdf.getAttribute("href"), basePath + name + ".pdf");
              const download = p.waitForEvent("download");
              await click(pdf);
              const file = await download;
              assert.equal(await file.failure(), null);
              assert.equal(
                require("node:fs")
                  .readFileSync(await file.path())
                  .subarray(0, 5)
                  .toString(),
                "%PDF-",
              );
              const expected = [1, 2, 3, 4, 5, 6].map((n) => basePath + "0" + n);
              assert.deepEqual(
                await p
                  .locator("#proposal ol button img")
                  .evaluateAll((imgs) => imgs.map((img) => img.getAttribute("src"))),
                expected.map((path) => path + "-sm.jpg"),
              );
              await click(p.locator("#proposal ol button").first());
              await modal.waitFor();
              for (const [i, path] of expected.entries()) {
                await picture.evaluate((e) => e.decode());
                assert.equal(await picture.getAttribute("src"), path + ".jpg");
                assert(await picture.evaluate((e) => e.naturalWidth >= 1055));
                if (i < 5) await p.keyboard.press("ArrowRight");
              }
              await click(btn("放大阅读"));
              assert(await modal.locator('[data-zoom="true"]').evaluate((e) => e.scrollHeight > e.clientHeight));
              await p.keyboard.press("Escape");
              await modal.waitFor({ state: "hidden" });
              if (await p.locator('[data-chapters] button[aria-expanded]').isVisible())
                await click(p.locator('[data-chapters] button[aria-expanded]'));
              await click(p.locator('main a[href="#materials"]'));
              await p.locator('main a[href="#materials"][aria-current="location"]').waitFor({ state: "attached" });
              for (const [label, t] of [
                ["体验现场", "visit"],
                ["延伸应用", "pack"],
              ]) {
                await click(btn(label));
                const obj = p.locator("#materials img");
                await obj.evaluate((el) => el.decode());
                assert.equal(await obj.getAttribute("src"), "/portfolio/events/" + name + "-" + t + ".jpg");
              }
              await click(btn("展开稿"));
              const sample = p.locator("#materials img");
              await sample.evaluate((e) => e.decode());
              assert.equal(await sample.getAttribute("src"), "/portfolio/events/" + name + "-print.svg");
              await shot(name + "-print");
              await click(btn("物料效果"));
              await sample.evaluate((e) => e.decode());
              assert.equal(await sample.getAttribute("src"), "/portfolio/events/" + name + "-kit.jpg");
            }
          }
          const art = p.locator('main button[aria-label^="放大查看"]');
          assert.equal(await art.count(), count);
          if (name === "platform" || name === "wechat") {
            const previews = p.locator("main [data-private-preview]");
            assert.equal(await previews.count(), name === "platform" ? 3 : 1);
            assert.equal(await p.locator('main img[src*="/cases/wechat-system/"]').count(), 0);
            assert.equal(await previews.locator("img,button,a").count(), 0);
            assert(
              await previews.evaluateAll((nodes) =>
                nodes.every((el) => getComputedStyle(el.querySelector("svg")).filter.includes("blur(")),
              ),
            );
            if (name === "wechat") {
              const tabs = p.locator("main button[aria-pressed]");
              const layouts = ["workspace", "knowledge", "classroom", "honours", "onboarding", "documents"];
              assert.equal(await tabs.count(), layouts.length);
              for (const [i, layout] of layouts.entries()) {
                await click(tabs.nth(i));
                assert.equal(await previews.getAttribute("data-private-preview"), layout);
                assert.equal(await p.locator('main img[src*="/cases/wechat-system/"]').count(), 0);
                assert.equal(await art.count(), 0);
              }
            }
          }
          if (count) {
            await click(art.first());
            const dialog = p.getByRole("dialog");
            await dialog.waitFor();
            await dialog
              .locator("[data-zoom] img")
              .last()
              .evaluate((e) => e.decode());
            if (name === "courses") {
              assert(
                await dialog.locator('[data-zoom="true"]').evaluate((e) => e.scrollHeight > e.clientHeight * 2),
              );
              await shot(name + "-read");
              await click(btn("适应屏幕"));
            } else {
              if (["dinner", "photos", "ads"].includes(name)) await shot(name + "-open");
              await click(btn("放大阅读"));
            }
            await p.keyboard.press("ArrowRight");
            await dialog
              .locator("[data-zoom] img")
              .last()
              .evaluate((e) => e.decode());
            if (name === "platform") {
              assert.equal(await dialog.getByRole("button", { name: "下一张" }).count(), 0);
              assert.equal(await dialog.locator('[data-zoom="true"]').count(), 1);
            }
            assert.match(
              await dialog.innerText(),
              ["platform", ...events.slice(1)].includes(name) ? /01\s+\// : /02\s+\//,
            );
            await p.keyboard.press("Escape");
            await dialog.waitFor({ state: "hidden" });
          }
          if (name === "films") {
            const movies = p.locator('main button[aria-label^="播放"]');
            assert.equal(await movies.count(), 19);
            const categories = [
              ["品牌项目", "commercial", 4],
              ["概念广告", "concept", 4],
              ["庆典现场", "event", 5],
              ["团队纪实", "team", 3],
              ["旅行短片", "personal", 3],
            ];
            const audio = p.locator("audio[data-global-sound]");
            const dialog = p.getByRole("dialog"),
              video = dialog.locator("video");
            const seen = new Set();
            for (const [label, key, count] of categories) {
              await click(btn(label));
              assert.equal(await movies.count(), count);
              assert.equal(new URL(p.url()).hash, "#" + key);
              assert.equal(await p.locator("main [data-series]").count(), 1);
              assert.equal(await p.locator("main [data-series]").getAttribute("data-series"), key);
              const titles = await movies.evaluateAll((nodes) =>
                nodes.map((el) => el.getAttribute("aria-label").split(" · ")[1]),
              );
              if (key === "personal") {
                assert(titles.includes("东龙洲的海岸"));
                await shot("travel");
              }
              await click(movies.first());
              await dialog.waitFor();
              for (let i = 0; i < count; i++) {
                if (i) await click(btn("下一部"));
                await p.waitForFunction((title) => {
                  const v = document.querySelector("dialog[open] video");
                  return v?.getAttribute("aria-label") === title && v.readyState >= 2 && v.currentTime > 0;
                }, titles[i]);
                seen.add(await video.getAttribute("src"));
                const duration = await video.evaluate((el) => Math.round(el.duration));
                const clock =
                  String(Math.floor(duration / 60)).padStart(2, "0") +
                  ":" +
                  String(duration % 60).padStart(2, "0");
                assert((await movies.nth(i).innerText()).includes(clock));
                assert(await audio.evaluate((el) => el.muted));
                if (key === "commercial" && i === 0) {
                  await shot("player");
                  await click(dialog.locator("summary").first());
                  await shot("film-story");
                }
              }
              await click(btn("下一部"));
              assert.equal(await video.getAttribute("aria-label"), titles[0]);
              await click(btn("关闭视频"));
              await video.waitFor({ state: "detached" });
              assert.equal(await audio.evaluate((e) => e.muted), false);
              await click(p.locator("main [data-series]").getByRole("button", { name: /连播/ }));
              await p.waitForFunction(() => document.querySelector("dialog video")?.currentTime > 0);
              await video.evaluate((v) => (v.currentTime = v.duration - 0.2));
              await p.waitForFunction(
                (title) => document.querySelector("dialog video")?.getAttribute("aria-label") === title,
                titles[1],
              );
              await click(btn("关闭视频"));
            }
            assert.equal(seen.size, 19);
            await p.reload({ waitUntil: "domcontentloaded" });
            await p.locator("[data-series=personal]").waitFor();
            await p.locator('button[aria-label="旅行短片"][aria-pressed=true]').waitFor();
            await click(btn("全部"));
            assert.equal(await movies.count(), 19);
            const last = movies.last();
            await last.evaluate((el) => {
              el.scrollIntoView({ block: "center", behavior: "instant" });
              el.addEventListener("click", () => (window.atPlayback = scrollY), { once: true, capture: true });
            });
            await (mobile ? last.tap() : last.click());
            await video.waitFor();
            await wait(670);
            await click(btn("关闭视频"));
            await dialog.waitFor({ state: "hidden" });
            await wait(100);
            assert(
              await p.evaluate(() => Math.abs(scrollY - window.atPlayback) < 3),
              "Film list must return to its playback position",
            );
          }
          if (name === "concept") {
            const pageVideo = p.locator("dialog[open] video");
            assert.equal(await p.locator("main video").count(), 0);
            await click(p.getByRole("button", { name: /四片连播/ }));
            for (const title of ["润田", "AMBRE", "SEKTOR", "ZIPPA"]) {
              await p.waitForFunction((title) => {
                const el = document.querySelector("dialog[open] video");
                return el?.getAttribute("aria-label") === title && el.currentTime > 0 && !el.paused;
              }, title);
              assert.equal(await pageVideo.evaluate((el) => Math.round(el.duration)), title === "润田" ? 30 : 16);
              const shots = p.getByRole("group", { name: "镜头目录" }).locator("button:has(time)");
              const queued = p.getByRole("group", { name: "本组片单" });
              assert.equal(await queued.locator("button").count(), 4);
              assert((await queued.locator('button[aria-current="true"]').innerText()).includes(title));
              assert.equal(await p.locator('dialog[open] button[aria-current="step"]').count(), 1);
              assert.equal(await shots.count(), title === "润田" ? 8 : 4);
              await click(shots.nth(2));
              await p.waitForFunction(() => document.querySelector("dialog[open] video").currentTime >= 4);
              await shot(title);
              await pageVideo.evaluate((el) => {
                el.currentTime = el.duration - 0.21;
              });
            }
            await click(btn("重播系列"));
            await p.waitForFunction(
              () => document.querySelector("dialog[open] video")?.getAttribute("aria-label") === "润田",
            );
            await click(btn("关闭视频"));
          }
          if (name !== "cases") {
            await setLanguage("EN");
            await wait(110);
            await shot(name + "-en");
            assert(!/[\u4e00-\u9fff]/.test(await p.locator("main h1").innerText()));
            await setLanguage("CN");
          }
        }
        assert.deepEqual(errors, []);
        console.log("PASS", size);
      } catch (e) {
        console.error("FAIL", p.url(), errors.slice(-6), (await p.locator("body").innerText()).slice(0, 120));
        if (output) await p.screenshot({ path: output + "/" + size + "-detail-err.jpg" });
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
