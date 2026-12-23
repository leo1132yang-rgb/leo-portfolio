// Run against pnpm start. Chromium should have WebGL 2 or SwiftShader available.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";

async function checkPointer(page, reduced = false) {
  const box = await page.locator("[data-profile-copy]").boundingBox();
  const x = Math.round(box.x + box.width * 0.52),
    y = Math.round(box.y + box.height * 0.56);
  const sky = page.locator("[data-profile-background] canvas");
  // Sample a patch behind the copy where the idle field is intentionally faint.
  const sample = () =>
    sky.evaluate(
      (canvas, [x, y]) => {
        const radius = Math.floor(Math.min(185, canvas.width * 0.145));
        const pixels = canvas
          .getContext("2d")
          .getImageData(x - radius, y - radius, radius * 2, radius * 2).data;
        let bright = 0,
          total = 0;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i] > 47) bright++;
          total += pixels[i];
        }
        return { bright, total };
      },
      [x, y],
    );
  const before = await sample();
  await page.mouse.move(x, y);
  await page.waitForTimeout(130);
  const active = await sample();
  if (reduced) {
    assert.deepEqual(active, before, "Pointer leaves the reduced-motion field unchanged");
    return;
  }
  await page.waitForTimeout(1250);
  const settled = await sample();
  assert(
    active.bright > Math.max(before.bright, settled.bright) + 4,
    "Local response fades after the pointer stops",
  );
}

async function checkBackground(page) {
  const sky = page.locator("[data-profile-background][data-particles] canvas");
  await sky.waitFor();
  const counts = await sky.evaluate((canvas) => {
    const { width, height } = canvas;
    const box = canvas.getBoundingClientRect();
    if (box.width < innerWidth - 1 || box.height < innerHeight - 1 || box.bottom < innerHeight - 1) return [];
    const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
    const counts = [0, 0, 0, 0];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (pixels[(y * width + x) * 4 + 3] > 24)
          counts[(x < width / 2 ? 0 : 1) + (y < height / 2 ? 0 : 2)]++;
      }
    }
    return counts;
  });
  assert(
    counts.length === 4 && counts.every((n) => n > 30),
    "Visible particles in all four quarters of the background",
  );
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    for (const width of [1440, 390, 820, 320]) {
      const phone = width < 768;
      const p = await browser.newPage({
        viewport: { width, height: phone ? 844 : 930 },
        isMobile: phone,
        hasTouch: phone,
        locale: "zh-CN",
        deviceScaleFactor: phone ? 2 : 1,
        reducedMotion: "no-preference",
      });
      p.setDefaultTimeout(9000);
      const errors = [];
      p.on("pageerror", (err) => errors.push(err.message));
      await p.goto(base + (phone ? "/#profile" : "/profile"));
      const host = p.locator('[data-render="points"]');
      const canvas = host.locator("canvas");
      await canvas.waitFor();
      const art = await host.boundingBox();
      const screen = await canvas.boundingBox();
      assert(
        Math.abs(screen.width / art.width - 1.6) < 0.01 && Math.abs(screen.height / art.height - 1.4) < 0.01,
        "Undistorted overscan",
      );
      const ready = p.locator('[data-render="points"][data-signed="true"]');
      const checkPhoto = async () => {
        await ready.waitFor();
        await canvas.waitFor();
        await p.waitForFunction(() => {
          const host = document.querySelector('[data-render="points"]');
          return (
            host?.querySelector("canvas") &&
            getComputedStyle(host.querySelector("img")).opacity === "1" &&
            getComputedStyle(host.querySelector("canvas")).opacity === "0"
          );
        });
      };
      await checkPhoto();
      // Let the moving particles join the ambient field before checking coverage.
      await p.waitForTimeout(3000);
      await checkBackground(p);
      if (!phone) await checkPointer(p);
      const replay = p.getByRole("button", { name: "重播粒子肖像" });
      const top = await p.evaluate(() => scrollY);
      if (phone) await replay.tap();
      else await replay.press("Enter");
      await p.locator('[data-render="points"][data-signed="false"]').waitFor();
      await checkPhoto();
      assert(Math.abs((await p.evaluate(() => scrollY)) - top) < 2);
      await p
        .locator("#coordinate-04 summary")
        .evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
      await checkBackground(p);
      if (phone) await canvas.waitFor({ state: "detached" });
      await p.evaluate(() => {
        const end =
          document.querySelector("#profile")?.getBoundingClientRect().bottom + scrollY ||
          document.documentElement.scrollHeight;
        window.scrollTo({ top: end - innerHeight, behavior: "instant" });
      });
      await checkBackground(p);
      if (phone)
        await p
          .locator("#profile")
          .evaluate((n) => n.scrollIntoView({ block: "start", behavior: "instant" }));
      else await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await checkPhoto();
      await p.emulateMedia({ reducedMotion: "reduce" });
      await replay.waitFor({ state: "hidden" });
      await p.locator('[data-render="photo"] img').waitFor();
      assert.equal(await p.locator("[data-render] canvas").count(), 0);
      await p.locator('[data-profile-background][data-running="false"][data-reduced="true"]').waitFor();
      await checkBackground(p);
      if (!phone) await checkPointer(p, true);
      if (phone) {
        const bg = p.locator("[data-profile-background] canvas");
        await p.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        await bg.waitFor({ state: "detached" });
        await p
          .locator("#profile")
          .evaluate((node) => node.scrollIntoView({ block: "start", behavior: "instant" }));
        await checkBackground(p);
      }
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert.deepEqual(errors, []);
      await p.close();
      console.log("PASS", width, "portrait, replay, full background, reduced motion");
    }
    const fallback = await browser.newPage({ viewport: { width: 1280, height: 820 } });
    await fallback.addInitScript(() => {
      const getContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (name, ...args) {
        return name === "webgl2" ? null : getContext.call(this, name, ...args);
      };
    });
    await fallback.goto(base + "/profile");
    const image = fallback.locator('[data-render="photo"] img');
    await image.waitFor();
    assert(await image.evaluate((i) => i.naturalWidth > 0 && getComputedStyle(i).opacity === "1"));
    assert.equal(await fallback.getByRole("button", { name: "重播粒子肖像" }).count(), 0);
    console.log("PASS static portrait without WebGL 2");
  } finally {
    await browser.close();
  }
})();
