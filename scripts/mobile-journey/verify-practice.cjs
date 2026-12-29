// Exercise the public case studies against pnpm start. No form data is sent.
const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";

async function verify(browser, width) {
  const phone = width < 768;
  const p = await browser.newPage({
    viewport: { width, height: phone ? 844 : 900 },
    locale: "zh-CN",
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: width === 320 ? "reduce" : "no-preference",
  });
  p.setDefaultTimeout(10000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message.slice(0, 140)));
  p.on("response", (r) => {
    if (r.url().startsWith(base) && r.status() >= 400) errors.push([r.url(), r.status()]);
  });
  const main = p.locator("main");
  const button = (label) => p.getByRole("button", { name: label, exact: true });
  const hit = async (el) => {
    await el.evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
    if (phone) await el.tap();
    else await el.click();
  };
  const check = async (label) => {
    if (process.env.OUTPUT_DIR) {
      await p.waitForTimeout(520);
      await p.screenshot({ path: process.env.OUTPUT_DIR + "/" + width + "-" + label + ".jpg", quality: 90 });
    }
    const over = await p
      .locator("[data-practice] :is(h2,h3,p,button,a,li,output,input)")
      .evaluateAll((nodes) =>
        nodes
          .filter(
            (n) => n.getBoundingClientRect().right > innerWidth + 1 || n.getBoundingClientRect().left < -1,
          )
          .map((n) => n.innerText.slice(0, 35)),
      );
    assert.deepEqual(over, [], label);
    assert.deepEqual(errors, []);
  };
  const visit = async (path) => {
    const res = await p.goto(base + path);
    if (res) assert.equal(res.status(), 200);
    else assert.equal(new URL(p.url()).hash, new URL(base + path).hash);
    await p.addStyleTag({ content: "nextjs-portal{display:none !important}" });
  };
  try {
    await visit(phone ? "/#profile" : "/profile");
    const item = p.locator("#coordinate-04");
    await item.waitFor();
    await p.waitForTimeout(700);
    await hit(item.locator("summary"));
    await hit(item.locator('a[href="/projects/brand-strategy?profile=04"]'));
    await main.locator('[data-practice="brand-strategy"]').waitFor();
    const back = p.locator(phone ? "header.site-nav [data-turn=back]" : "main header a[data-turn=back]");
    assert.match(await back.innerText(), /个人履历/);
    await hit(back);
    await item.locator("details[open]").waitFor();
    if (phone) {
      await visit("/projects");
      await p.locator('#projects [data-layout="list"]').first().waitFor();
      await hit(button("品牌策略与运营"));
      await hit(p.locator('.projects-gallery__card[href="/projects/user-operations"]'));
      await main.locator("#segments").waitFor();
      await hit(back);
      await p.locator("#projects .projects-gallery__filters").waitFor();
      assert.equal(await button("品牌策略与运营").getAttribute("aria-pressed"), "true");
      await hit(button("全部"));
    }
    await visit(phone ? "/#projects" : "/projects");
    await p.locator(".projects-gallery__filters").waitFor();
    await p.waitForTimeout(620);
    await hit(button("品牌策略与运营"));
    assert.equal(await p.locator(".projects-gallery__card").count(), 3);
    if (phone) {
      await hit(p.locator('[aria-controls=contents-brand-strategy]'));
      await hit(p.locator('#contents-brand-strategy a[href="/projects/brand-strategy"]'));
    } else await hit(p.locator('.projects-gallery__card[href="/projects/brand-strategy"]'));
    const exhibit = main.locator("#crown");
    await hit(main.locator('a[href="/projects/brand-strategy/zhai-crown"]:visible').first());
    await p.waitForTimeout(900);
    const angle = exhibit.getByRole("slider", { name: "拖动观冠" });
    await angle.press("End");
    await p.waitForFunction(() => document.querySelector("#crown video")?.currentTime >= 2.8);
    await angle.press("Home");
    await p.waitForFunction(() => document.querySelector("#crown video")?.currentTime < 0.1);
    await hit(p.getByRole("button", { name: /观看纪录片/ }));
    await p.waitForFunction(() => document.querySelector("dialog video")?.readyState >= 2);
    assert.equal(await p.locator("dialog video").evaluate((v) => Math.round(v.duration)), 181);
    await hit(button("关闭视频"));
    await hit(button("钉珠"));
    await hit(button("从这里播放"));
    await p.waitForFunction(() => document.querySelector("dialog video")?.currentTime >= 86.4);
    await p.keyboard.press("Escape");
    await p.locator("dialog video").waitFor({ state: "hidden" });
    await hit(exhibit.getByRole("button", { name: /继续观看/ }));
    await p.waitForFunction(() => document.querySelector("dialog video")?.currentTime >= 86);
    await hit(button("关闭视频"));
    await hit(button("珠结"));
    await hit(button("放大查看 · 珠结"));
    const plate = p.getByRole("dialog", { name: "图片浏览" });
    await plate.waitFor();
    await p.keyboard.press("Escape");
    await plate.waitFor({ state: "hidden" });
    await check("crown");
    await hit(exhibit.getByRole("button", { name: /看珠结片段/ }));
    await p.waitForFunction(() => document.querySelector("dialog video")?.currentTime >= 111);
    await hit(button("关闭视频"));
    if (phone) {
      await hit(p.locator("header.site-nav button[aria-haspopup=dialog]").first());
      await hit(p.locator('dialog[open] a[href="/projects/brand-strategy/luanfeng"]'));
    } else await hit(main.locator('header a[href="/projects/brand-strategy/luanfeng"]:visible').first());
    await p.waitForTimeout(600);
    const series = main.locator("#luanfeng");
    for (const label of ["日常自戴", "新婚赠礼", "婚礼主角"]) {
      await hit(button(label));
      assert.equal(await button(label).getAttribute("aria-pressed"), "true");
    }
    await hit(series.locator('a[href="#jewellery"]').first());
    await p.waitForTimeout(900);
    const spread = series.locator("#jewellery");
    const change = button("有凤来仪");
    await change.focus();
    await p.keyboard.press("ArrowLeft");
    assert.equal(await button("凤栖花").getAttribute("aria-pressed"), "true");
    await p.keyboard.press("ArrowRight");
    assert.equal(await change.getAttribute("aria-pressed"), "true");
    if (phone) {
      const touch = await p.context().newCDPSession(p);
      const image = button("放大查看 · 有凤来仪 · 珍珠流苏");
      await image.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
      const box = await image.boundingBox();
      const swipe = (type, x) =>
        touch.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x === null ? [] : [{ x, y: box.y + box.height / 2 }],
        });
      await swipe("touchStart", width * 0.75);
      await swipe("touchMove", width * 0.54);
      await swipe("touchMove", width * 0.24);
      await swipe("touchEnd", null);
      await button("放大查看 · 含嫣 · 牡丹流苏").waitFor();
      assert.equal(await p.locator("dialog[open]").count(), 0);
      await hit(button("上一款"));
    }
    for (const [i, label] of ["有凤来仪", "含嫣", "瑶台信", "入云端", "凤栖花"].entries()) {
      const pick = series.locator("#jewellery button[aria-pressed]").filter({ hasText: label }).first();
      await hit(pick);
      if (width <= 960) await hit(button("效果图"));
      const render = spread.locator("[data-render=true]");
      await render.waitFor();
      if (width > 960) {
        const wear = await spread.locator("button:has(img[aria-hidden=false])").boundingBox();
        const cut = await render.boundingBox();
        assert(cut.x >= wear.x + wear.width - 1 && Math.abs(cut.y - wear.y) < 2);
      }
      const product = render.locator("img");
      await product.evaluate((img) => img.decode());
      assert((await product.getAttribute("src")).endsWith("/" + [11, 17, 20, 14, 23][i] + ".jpg"));
      await hit(render);
      const viewer = p.getByRole("dialog", { name: "图片浏览" });
      await viewer.waitFor();
      await p.keyboard.press("ArrowRight");
      await p.keyboard.press("Escape");
      await viewer.waitFor({ state: "hidden" });
      await hit(button(["单簪细节", "单戴耳钉", "单戴耳钉", "卷草细节", "侧面佩戴"][i]));
      await check(label);
    }
    await hit(button("播放系列短片 02:13"));
    await p.waitForFunction(() => document.querySelector("dialog video")?.currentTime > 0);
    const movie = p.locator("dialog video");
    assert.equal(await movie.evaluate((el) => Math.round(el.duration)), 133);
    assert.match(await movie.getAttribute("src"), /luanfeng\.mp4/);
    await hit(button("关闭视频"));
    await hit(button("遗簪"));
    await hit(button("从片段播放 · 遗簪"));
    await p.waitForFunction(() => document.querySelector("dialog video")?.currentTime >= 75);
    await p.keyboard.press("Escape");
    await check("film");
    for (const [i, label] of ["社交组图", "试戴手札", "系列海报"].entries()) {
      await hit(button(label));
      assert.equal(await series.locator("#press figure").count(), [6, 2, 1][i]);
      await check(label);
    }
    await hit(series.locator("#launch button").filter({ hasText: "复盘" }));
    assert.match(await series.innerText(), /有效咨询率/);
    await hit(back);
    await main.locator("#case-luanfeng").waitFor();
    await hit(main.locator('a[data-turn="next"]:visible').first());
    const story = main.locator("#storyboard");
    await story.waitFor();
    assert.match(await main.locator("h1").innerText(), /iPhone Duo/);
    assert.equal(await main.locator("#strategy li").count(), 4);
    assert.equal(await main.locator('#store a[download][href$="store-kit.pdf"]').count(), 1);
    assert.doesNotMatch(
      await main.locator('[data-practice="integrated-marketing"]').innerText(),
      /虚拟|模拟|独立提案|概念图/,
    );
    assert.match(await main.locator("#orders").innerText(), /600 单/);
    assert.match(await main.locator("#test-budget").innerText(), /3,000/);
    await hit(button("播放预演"));
    await hit(button("暂停预演"));
    await hit(story.getByRole("button", { name: /镜头 03/ }));
    assert.match(await story.innerText(), /00:06/);
    for (const [i, channel] of ["小红书", "抖音", "门店", "电商"].entries()) {
      await hit(button(channel));
      assert.equal(await button(channel).getAttribute("aria-pressed"), "true");
      const media = main.locator("#channels figure a[download] img");
      assert.equal(await media.count(), [1, 2, 1, 2][i]);
      await media.first().scrollIntoViewIfNeeded();
      await media.evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
      await check(channel);
    }
    assert.equal(await main.locator("#calendar li").count(), 4);
    await hit(button("线上放量"));
    await main.locator("#budget").press("End");
    assert.match(await main.locator('output[for="budget"]').first().innerText(), /120,000/);
    assert.match(await main.locator("#orders").innerText(), /1,200 单/);
    assert.match(await main.locator("#test-budget").innerText(), /9,600/);
    await main.locator("#contribution").press("End");
    assert.match(await main.locator("#orders").innerText(), /600 单/);
    await main.locator("#contribution").press("ArrowLeft");
    assert.match(await main.locator("#orders").innerText(), /616 单/);
    assert.equal(await main.locator("#review article").count(), 3);
    const totals = await main.locator("#investment li b").allTextContents();
    assert.equal(
      totals.reduce((value, text) => value + Number(text.replace(/\D/g, "")), 0),
      120000,
    );
    assert.match(totals[2], /48,000/);
    await check("duo");
    await hit(main.locator('a[data-turn="next"]:visible').first());
    const coffee = main.locator("#coffee");
    await coffee.waitFor();
    const operations = main.locator('[data-practice="user-operations"]');
    assert.equal(await operations.locator("input, form, canvas, iframe").count(), 0);
    assert.equal(await operations.locator("#points article").count(), 3);
    assert.match(
      await operations.locator("#points article").first().innerText(),
      /500 多名前线同事搭建线上学习体系/,
    );
    assert.match(await operations.innerText(), /日常积分[\s\S]*额外奖励/);
    assert.match(await coffee.innerText(), /MVP Coffee[\s\S]*前线兑换[\s\S]*后台核销/);
    assert.doesNotMatch(await operations.innerText(), /重新体验|确认兑换|MVP 0716|模拟|苔时/);
    const practice = operations.locator("#points details");
    assert.equal(await operations.locator("#points details[open]").count(), 0);
    for (const item of await practice.all()) {
      await hit(item.locator("summary"));
      await item.locator("p").first().waitFor();
      assert.equal(await item.locator("p:visible").count(), 2);
      await hit(item.locator("summary"));
    }
    const groups = operations.locator("#segments button");
    assert.equal(await groups.count(), 4);
    for (const [i, action] of ["邀请提问", "邀请尝试", "反馈给作者", "邀请回访"].entries()) {
      await hit(groups.nth(i));
      assert.equal(await operations.locator("#outreach h3:visible").innerText(), action);
      assert.equal(await groups.nth(i).getAttribute("aria-pressed"), "true");
    }
    const steps = operations.locator("#relay ol button");
    assert.equal(await steps.count(), 4);
    assert.equal(await operations.locator("a[download][href$='.pdf']").count(), 2);
    assert.ok(await button("上一步").isDisabled());
    for (const [i, file] of ["ask", "answer", "return", "worksheet"].entries()) {
      await hit(steps.nth(i));
      const path = "/portfolio/engagement/" + file + ".jpg";
      assert.equal(await operations.locator("#stage img[data-current=true]").getAttribute("src"), path);
      assert.equal(await operations.locator("#stage a[download]").getAttribute("href"), path);
    }
    assert.ok(await button("下一步").isDisabled());
    await hit(button("上一步"));
    await hit(button("放大查看 · 同事回访"));
    const viewer = operations.getByRole("dialog");
    await hit(viewer.getByRole("button", { name: "下一张", exact: true }));
    assert.match(await viewer.innerText(), /复盘表/);
    await hit(viewer.getByRole("button", { name: "关闭照片", exact: true }));
    assert.equal(await steps.last().getAttribute("aria-pressed"), "true");
    await hit(operations.locator("#incentives summary"));
    await operations.locator("#incentives p").first().waitFor();
    assert.match(await operations.locator("#incentives").innerText(), /发放后核对领取/);
    const measures = operations.locator("#review button");
    assert.equal(await measures.count(), 4);
    assert.equal(await measures.nth(1).getAttribute("aria-pressed"), "true");
    for (const item of await measures.all()) {
      await hit(item);
      const metric = operations.locator("#metric");
      assert.ok((await metric.innerText()).includes(await item.innerText()));
      assert.match(await metric.innerText(), /× 100%[\s\S]*下一步/);
      await hit(metric.locator("summary"));
      await metric.locator("details p").waitFor();
      assert.match(await metric.innerText(), /分母为零/);
    }
    await check("coffee");
    await hit(back);
    await p.locator('.projects-gallery__filters button[aria-pressed="true"]').waitFor();
    await p.waitForTimeout(660);
    assert.equal(await button("品牌策略与运营").getAttribute("aria-pressed"), "true");
    await visit("/projects/platform");
    const toCoffee = main.locator("#rewards");
    await hit(toCoffee);
    await coffee.waitFor();
    await hit(main.locator('a[href="/projects/platform#rewards"]'));
    await toCoffee.waitFor();
    assert.equal(await main.locator("[data-private-preview]").count(), 3);
    await visit("/projects/integrated-marketing/slope");
    await main.locator("#calendar").waitFor();
    for (const [i, label] of ["预热", "开业", "回访", "复盘"].entries()) {
      await hit(button(label));
      assert.match(
        await main.locator("#calendar").innerText(),
        [/01 — 14/, /15 — 30/, /31 — 60/, /61 — 90/][i],
      );
    }
    await hit(button("扩大触达"));
    await main.locator("#budget").press("End");
    assert.match(await main.locator("output").innerText(), /120,000/);
    assert.match(await main.innerText(), /48,000/);
    await check("budget");
    await visit("/projects/user-operations/moss");
    await main.locator("#follow-up").waitFor();
    await hit(button("余木"));
    await hit(button("明早提醒我一次"));
    assert.match(await main.innerText(), /晾干的木头/);
    await hit(button("想再试一次"));
    assert.match(await main.innerText(), /试用凭条/);
    await hit(button("换一种选择"));
    await hit(button("不用联系"));
    assert.match(await main.innerText(), /停止联系/);
    await hit(button("换一种选择"));
    await hit(button("明早提醒我一次"));
    await hit(button("不再提醒"));
    await check("exit");
    const result = main.locator("ol[aria-live] li:last-child b");
    assert.equal(await result.innerText(), "28");
    await main.locator("input[type=range]").first().press("Home");
    assert.equal(await result.innerText(), "0");
    await hit(button("恢复初始参数"));
    assert.equal(await result.innerText(), "28");
    await check("return");
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      width,
      "profile, crown exhibit, film, collection, Duo, MVP Coffee, calendar, budget, opt-in, opt-out, repeat purchase, return",
    );
  } catch (e) {
    console.log(width, p.url(), errors);
    throw e;
  } finally {
    await p.close();
  }
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    const sizes = process.argv.slice(2).map(Number);
    for (const width of sizes.length ? sizes : [1440, 390, 820, 320]) await verify(browser, width);
  } finally {
    await browser.close();
  }
})();
