const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.TEST_URL || "http://127.0.0.1:3000";
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  try {
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [320, 720],
    ]) {
      const phone = width < 768,
        ctx = await browser.newContext({
          viewport: { width, height },
          locale: "zh-CN",
          hasTouch: phone,
          isMobile: phone,
          reducedMotion: width === 320 ? "reduce" : "no-preference",
          permissions: ["clipboard-read", "clipboard-write"],
        });
      const p = await ctx.newPage(),
        errors = [],
        videos = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(url)) errors.push([r.status(), r.url()]);
      });
      p.on("request", (r) => {
        if (/\.mp4/.test(r.url())) videos.push(r.url());
      });
      const setLanguage = async code => {
        if (phone) await click(btn(code === "EN" ? "打开探索导航" : "Open explore navigation"));
        await click(btn(code));
        if (phone) await click(btn(code === "EN" ? "Close navigation" : "关闭导航"));
      };
      const click = (el) => (phone ? el.tap() : el.click()),
        btn = (name) => p.getByRole("button", { name, exact: true }),
        link = (name) => p.getByRole("link", { name, exact: true });
      const goto = async (path) => {
        await p.goto(url + path, { waitUntil: "domcontentloaded" });
        await p.waitForTimeout(480);
      };
      const shot = async (name) => {
        await p.waitForTimeout(400);
        if (process.env.OUTPUT_DIR)
          await p.screenshot({ path: process.env.OUTPUT_DIR + "/" + width + "-" + name + ".jpg", quality: 86 });
      };
      p.setDefaultTimeout(12000);
      try {
        await goto("/");
        await p.locator("#home").waitFor();
        if (width === 320)
          assert.equal(
            await p
              .locator("#home")
              .evaluate(
                (el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
              ),
            0,
          );
        assert(!videos.length);
        await click(btn("播放个人作品短片 · 48 秒"));
        await p.waitForFunction(() => document.querySelector("dialog[open] video")?.currentTime > 0);
        assert.equal(await p.locator("audio").evaluate((el) => el.muted), true);
        await shot("landing-reel");
        const show = p.getByRole("dialog", { name: "个人作品短片" });
        assert.equal(await show.getByRole("link").count(), 5);
        const src = await show.locator("video").evaluate((v) => v.currentSrc);
        assert(src.endsWith(phone ? "/leo-li-720.mp4" : "/leo-li.mp4"));
        assert.equal(await show.locator("video").evaluate((v) => v.duration), 48);
        await show.getByRole("heading", { name: "李阳作品集" }).waitFor();
        assert(await show.locator("video").evaluate((v) => v.videoWidth === v.videoHeight * 2));
        if (!phone) {
          const before = await show.locator("video").boundingBox();
          await click(btn("影院模式"));
          assert((await show.locator("video").boundingBox()).width > before.width);
          assert.equal(await show.getByRole("group", { name: "短片章节" }).count(), 0);
          await click(btn("影院模式"));
        }
        await click(btn("复制短片链接"));
        assert.equal(await p.evaluate(() => navigator.clipboard.readText()), url + "/#showreel");
        for (const [i, item] of require("../../data/showreel.json").entries()) {
          const button = btn("跳至 · " + item.title.cn);
          await click(button);
          await p.waitForFunction((at) => {
            const video = document.querySelector("dialog video");
            return !video.seeking && video.currentTime >= at && video.currentTime < at + 3;
          }, item.at);
          assert.equal(await button.getAttribute("aria-current"), "step");
          assert.equal(await show.getByRole("link").nth(i).getAttribute("href"), item.href);
        }
        await click(btn("商业概念片 · 四片连播"));
        await p.waitForFunction(
          () =>
            document.querySelector("dialog video")?.getAttribute("aria-label") === "润田" &&
            document.querySelector("dialog video").currentTime > 0,
        );
        await p.locator("dialog[open] video").evaluate((v) => (v.currentTime = v.duration - 0.22));
        await p.waitForFunction(
          () => document.querySelector("dialog[open] video")?.getAttribute("aria-label") === "AMBRE",
        );
        await click(btn("关闭视频"));
        assert.equal(await p.locator("audio").evaluate((el) => el.muted), false);
        const tools = p.locator("#home #tools");
        const apps = tools.getByRole("button");
        assert.equal(await apps.count(), 7);
        assert((await tools.boundingBox()).height <= 48);
        for (let i = 0; i < 7; i++) {
          const app = apps.nth(i);
          await click(app);
          assert.equal(await app.getAttribute("aria-pressed"), "true");
          assert((await tools.getByRole("status").innerText()).includes(await app.getAttribute("aria-label")));
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        await p.keyboard.press("Escape");
        assert.equal(await tools.getByRole("status").innerText(), "");
        assert.equal(new URL(p.url()).hash, "");
        assert.equal(await p.locator(".site-footer img, main > section#journal, #home [role=group]:not(#tools) button img").count(), 0);
        if (phone) {
          await click(p.locator('header.site-nav a[href="/projects"]'));
          await p.locator('#projects [data-layout="list"]').first().waitFor();
          const cards = p.locator("#projects [data-layout]").first();
          assert.equal(await cards.getAttribute("data-layout"), "list");
          await click(btn("画廊视图"));
          assert.equal(await cards.getAttribute("data-layout"), "grid");
          await click(btn("列表视图"));
        } else {
          assert.equal(await p.locator("main > #projects ~ section img").count(), 0);
          await p.locator("#journal").focus();
          await p.locator('#projects [data-print][data-art="/portfolio/writing/before-dinner.webp"]').waitFor();
        }
        await click(p.locator('#projects a#journal[href^="/projects/articles"]'));
        await p.waitForURL(phone ? "**/projects/articles" : "**/projects/articles?featured=journal");
        await p.getByRole("heading", { name: "吃饭以前", exact: true }).waitFor();
        assert.equal(await p.locator("main ol a").count(), 9);
        assert.equal(await p.locator('[id^="note-"]').count(), 0);
        await goto("/#showreel");
        await show.waitFor();
        await click(link("观看舞台实录"));
        await p.waitForURL("**/projects/videos#film-silk-road");
        const player = p.getByRole("dialog", { name: "视频放映" });
        await player.waitFor();
        await click(player.getByRole("button", { name: /07:42.*案前独白/ }));
        await p.waitForFunction(() => document.querySelector("dialog video")?.currentTime >= 462);
        await click(btn("复制影片链接"));
        assert.equal(await p.evaluate(() => navigator.clipboard.readText()), p.url());
        await click(btn("关闭视频"));
        assert.equal(new URL(p.url()).hash, "#commercial");
        await goto("/");
        if (phone) await click(btn("打开探索导航"));
        await click(btn("联系我"));
        await p.getByRole("dialog", { name: "李阳" }).waitFor();
        await shot("contact");
        await click(p.getByRole("dialog").getByRole("button", { name: "复制邮箱" }));
        await p.getByText("邮箱已复制", { exact: true }).waitFor();
        const [file] = await Promise.all([p.waitForEvent("download"), click(link("保存名片"))]);
        assert.equal(file.suggestedFilename().toLowerCase(), "leo-li.vcf");
        assert.equal(await file.failure(), null);
        await p.keyboard.press("Escape");
        assert.equal(await p.locator("dialog[open]").count(), 0);
        await goto(phone ? "/#profile" : "/profile");
        for (const locale of ["cn", "en"]) {
          if (locale === "en") await setLanguage("EN");
          const pdf = p.locator('a[download][href$=".pdf"]');
          assert.equal(await pdf.getAttribute("href"), "/portfolio/leo-li-" + locale + ".pdf");
          const [d] = await Promise.all([p.waitForEvent("download"), click(pdf)]);
          assert.equal(await d.failure(), null);
        }
        await setLanguage("CN");
        await goto("/projects/photography");
        await click(p.locator("main article button").first());
        await click(p.getByRole("button", { name: /^查看第 8 张/ }));
        await shot("jump");
        assert.match(await p.getByRole("dialog").innerText(), /08\s+\/\s+09/);
        await p.keyboard.press("Escape");
        if (phone) {
          await click(btn("项目目录"));
          await click(p.locator('dialog[open] a[href="/projects/articles"]'));
        } else await click(p.getByRole("link", { name: /^下一个项目 · / }));
        await p.waitForURL("**/projects/articles");
        if (phone) {
          await click(btn("项目目录"));
          await click(p.locator('dialog[open] a[href="/projects/photography"]'));
        } else await click(p.getByRole("link", { name: /^上一个项目 · / }));
        await p.waitForURL("**/projects/photography");
        await goto("/projects/brand-events");
        const canTransition = await p.evaluate(() => {
          if (!document.startViewTransition) return false;
          const start = document.startViewTransition.bind(document);
          window.routeSnapshots = [];
          document.startViewTransition = (cb) => {
            const transition = start(cb);
            const before = document.querySelector('[style*="leo-art"]')?.dataset.art;
            transition.ready.then(() => {
              window.routeSnapshots.push([before, document.querySelector('[style*="leo-art"]')?.dataset.art]);
            });
            return transition;
          };
          return true;
        });
        await click(p.locator('main a[href="/cases/annual-dinner"]'));
        await p.waitForURL("**/cases/annual-dinner");
        if (canTransition) {
          if (!phone) await p.waitForFunction(() => window.routeSnapshots.length > 0);
          const cover = "/portfolio/dinner.webp";
          assert.deepEqual(await p.evaluate(() => window.routeSnapshots), phone ? [] : [[cover, cover]]);
          await p.waitForFunction(() => !document.querySelector('[style*="leo-art"]'));
        }
        await click(p.locator('main a[href="/projects/videos?via=dinner#film-champ-dinner"]'));
        await player.waitFor();
        assert.equal(await player.locator("video").getAttribute("aria-label"), "丽思卡尔顿晚宴");
        await p.keyboard.press("Escape");
        await p.waitForURL("**/cases/annual-dinner#dinner-film");
        for (const slug of ["okx", "futu"]) {
          await goto("/projects/brand-events#" + slug);
          await p.waitForURL("**/cases/" + slug);
          await p.locator("main h1").filter({ hasText: slug.toUpperCase() }).waitFor();
          await p.reload({ waitUntil: "domcontentloaded" });
          await p.locator("main h1").filter({ hasText: slug.toUpperCase() }).waitFor();
          await click(p.locator(phone ? "header.site-nav a[data-turn=back]" : "main header a").first());
          await p.waitForURL("**/projects/brand-events#case-" + slug);
          const card = p.locator("#case-" + slug);
          await p.waitForFunction((slug) => {
            const r = document.querySelector("#case-" + slug)?.getBoundingClientRect();
            return r && r.top >= 0 && r.top < innerHeight * 0.48;
          }, slug);
          await click(card);
          await p.waitForURL("**/cases/" + slug);
          await p.locator("main h1").filter({ hasText: slug.toUpperCase() }).waitFor();
        }
        await goto("/about");
        assert.equal(new URL(p.url()).pathname, "/profile");
        for (const path of ["/method", "/leo-os", "/leo-pocket", "/end"]) {
          await goto(path);
          await p.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
          await p.waitForTimeout(100);
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          await setLanguage("EN");
          await p.waitForTimeout(120);
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          await setLanguage("CN");
        }
        assert.deepEqual(errors, []);
        console.log("PASS", width, "contact, downloads, home reel, gallery, project links and about pages");
      } catch (e) {
        await shot("extra-error");
        console.log(
          "FAIL",
          width,
          p.url(),
          errors,
          await p
            .locator("dialog[open]")
            .first()
            .innerText({ timeout: 400 })
            .catch(() => ""),
        );
        throw e;
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
