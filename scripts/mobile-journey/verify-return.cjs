const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.MOBILE_TEST_URL || process.env.TEST_URL || 'http://127.0.0.1:3000';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await page.goto(base + '/#profile');
    await page.waitForURL('**/profile');
    await page.locator('header.site-nav a[href="/projects"]').tap();
    const projects = page.locator('#projects');
    await projects.getByRole('button', { name: '影像与写作', exact: true }).tap();
    const work = projects.locator('a[href="/projects/articles"]');
    await work.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const before = await page.evaluate(() => scrollY);
    await work.tap();
    await page.waitForURL('**/projects/articles');
    await page.goBack();
    await page.waitForURL('**/projects?group=stories');
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => scrollY);
    console.log({ before, after, url: page.url() });
    assert(Math.abs(after - before) < 8, 'Browser Back restores scrolled position after entering via the legacy profile link');
    assert.equal(await projects.getByRole('button', { name: '影像与写作', exact: true }).getAttribute('aria-pressed'), 'true');
    const fresh = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const direct = await fresh.newPage();
    await direct.goto(base + '/projects/articles?category=short-fiction');
    await direct.reload();
    await direct.locator('header.site-nav a[data-turn=back]').tap();
    await direct.waitForURL('**/projects');
    await direct.locator('#projects[data-filter=all]').waitFor();
    await direct.waitForTimeout(500);
    assert.equal(await direct.evaluate(() => scrollY), 0, 'A shared project opens the index from the start');
    console.log('PASS browser Back preserves filter/position; direct child refresh returns to Projects chapter');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
