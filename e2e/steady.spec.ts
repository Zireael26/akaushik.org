import { expect, test, type Page } from '@playwright/test';
import { pretendCard } from './card';

/**
 * Nothing may move after the first paint, whatever the machine can draw and however late the font is.
 * Chrome's own score is read, and the words are measured as well: on a Mac, Chrome gives no score at all
 * for a jump from the live page to the plain one, and on Linux the same jump scored 0.41.
 */
const LIMIT = 0.02;
type Seen = { score: number; far: number; what: string; frames: number };

test.skip(({ browserName, viewport }) => browserName !== 'chromium' || viewport?.width !== 1440);
test.describe.configure({ timeout: 60_000 });

async function watch(page: Page, slowFont: boolean) {
  await page.addInitScript(() => {
    const seen = { score: 0, far: 0, what: '', frames: 0 };
    const first = new Map<string, DOMRect>();
    Object.assign(window, { seen });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) seen.score += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
    const look = () => {
      requestAnimationFrame(look);
      if (document.readyState === 'loading' || !document.querySelector('.lead')) return;
      seen.frames += 1;
      for (const words of ['h1', '.home', '#p-name .lead', 'h1 span:last-child']) {
        const now = document.querySelector(words)!.getBoundingClientRect();
        const was = first.get(words) ?? now;
        first.set(words, was);
        const far = Math.max(Math.abs(now.x - was.x), Math.abs(now.y - was.y)) / Math.max(innerWidth, innerHeight);
        if (far > seen.far) Object.assign(seen, { far, what: words });
      }
    };
    look();
  });
  if (slowFont) {
    await page.route(/assets\/anek-.*woff2/, async (route) => {
      await new Promise((done) => setTimeout(done, 1500));
      await route.continue();
    });
  }
}

/** The live page, all its words in place, and only the sand missing. */
async function withoutSand(page: Page) {
  await expect(page.locator('#matter')).toBeHidden({ timeout: 20_000 });
  await expect(page.locator('#read')).toContainText('The words are all here');
  await expect(page.locator('body')).toHaveClass('live');
  await expect(page.locator('h1')).toBeVisible();
}

async function steady(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))));
  // a slow machine draws few frames, so wait for enough of them
  await page.waitForFunction(() => (window as unknown as { seen: Seen }).seen.frames > 5);
  const seen = await page.evaluate(() => (window as unknown as { seen: Seen }).seen);
  expect(seen.score, 'layout shift').toBeLessThan(LIMIT);
  expect(seen.far, `${seen.what} moved by this share of the screen`).toBeLessThan(LIMIT);
}

for (const [width, height] of [[1350, 940], [390, 844]] as const) {
  for (const slowFont of [false, true]) {
    const how = `${width} wide, ${slowFont ? 'slow' : 'quick'} font`;
    test(`no WebGL, ${how}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(() => Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }));
      await watch(page, slowFont);
      await page.goto('/');
      await expect(page.locator('body')).toHaveClass('plain nogl');
      await steady(page);
    });

    test(`the sand fails after the page is up, ${how}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await pretendCard(page);
      await page.route(/js\/engine/, (route) => route.abort());
      await watch(page, slowFont);
      await page.goto('/');
      await withoutSand(page);
      await steady(page);
      await page.locator('#q').fill('truck');
      await page.locator('#q').press('Enter');
      await expect(page.locator('#p-neev h2')).toBeVisible();
      await page.locator('#plain').click();
      await expect(page.locator('#plain')).toHaveText('Back to the questions');
    });
  }
}

for (const [width, height] of [[1350, 940], [390, 844]] as const) {
  for (const slowFont of [false, true]) {
    test(`WebGL drawn by the processor, ${width} wide, ${slowFont ? 'slow' : 'quick'} font`, async ({ playwright, baseURL }) => {
      const browser = await playwright.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
      try {
        const page = await browser.newPage({ baseURL, viewport: { width, height } });
        await watch(page, slowFont);
        await page.goto('/');
        // it does have WebGL, only not a kind the sand could use
        expect(await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))).toBe(true);
        await withoutSand(page);
        await steady(page);
        // and nothing big is fetched for a picture that cannot be drawn
        expect(await page.evaluate(() => performance.getEntriesByType('resource').filter(({ name }) => /js\/(engine|scenes|chunk)/.test(name)).length)).toBe(0);
      } finally {
        await browser.close();
      }
    });
  }
}
