import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { pretendCard } from './card';

const WORK = ['Neev', 'VeriCite', 'Bluehost AI Builder', 'curat.money', 'Trellis', 'EffiSite', 'ClusterBid'];
const noGl = () => {
  Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined });
};

/** What a person can read, one line of text at a time, without the switch that differs by design. */
const words = (page: Page) =>
  page.locator('main').evaluate((main) => (main as HTMLElement).innerText.replace(/\s+/g, ' ').trim());

/** No idle buttons, and every link to a part of the page has that part and goes there. */
async function nothingDead(page: Page) {
  await page.goto('/');
  await expect(page.locator('button:visible')).toHaveCount(0);
  const lost = await page.locator('a[href^="#"]').evaluateAll((links) =>
    links
      .filter((a) => a.checkVisibility() || a.className === 'skip')
      .map((a) => (a as HTMLAnchorElement).hash)
      .filter((hash) => !document.querySelector(hash)?.checkVisibility()),
  );
  expect(lost).toEqual([]);
  await page.locator('#p-work .list a').first().click();
  await expect(page.locator('#p-neev h2')).toBeInViewport();
}

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('the front page has every word, heading and link', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText(/Abhishek\s+Kaushik/);
    await expect(page.locator('h1')).toBeVisible();
    for (const name of WORK) await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    for (const name of ['Work', 'Writing', 'About', 'Contact']) await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(page.locator('main a[href^="/work/"]')).toHaveCount(7);
    expect(await page.locator('main a[href^="/writing/"]').count()).toBeGreaterThanOrEqual(5);
    await expect(page.locator('main a[href="mailto:hello@akaushik.org"]').first()).toBeVisible();
  });

  test('nothing on it is dead', async ({ page }) => {
    await nothingDead(page);
  });
});

test('without WebGL nothing on it is dead', async ({ page }) => {
  await page.addInitScript(noGl);
  await nothingDead(page);
});

test('"Text only" leaves no dead studio buttons, and its links reach their part', async ({ page }) => {
  await pretendCard(page);
  await page.route(/engine/, () => {});
  await page.goto('/');
  await expect(page.locator('body')).toHaveClass('live');
  await page.locator('#plain').click();
  await expect(page.locator('#p-studios [data-pot]:enabled')).toHaveCount(0);
  await expect(page.locator('.skip')).toHaveText('Skip to the words');
  await page.locator('#p-work .list a').first().click();
  await expect(page.locator('#p-neev h2')).toBeInViewport();
});

test('no WebGL, and no scripts, give the same words', async ({ browser, baseURL }) => {
  const read = async (options: { javaScriptEnabled: boolean }) => {
    const context = await browser.newContext({ baseURL, ...options });
    const page = await context.newPage();
    if (options.javaScriptEnabled) await page.addInitScript(noGl);
    await page.goto('/');
    await page.waitForLoadState('load');
    const text = await words(page);
    await context.close();
    return text;
  };
  expect(await read({ javaScriptEnabled: true })).toBe(await read({ javaScriptEnabled: false }));
});

test('without WebGL it is one plain page that passes axe', async ({ page, browserName }) => {
  await page.addInitScript(noGl);
  await page.goto('/');
  await expect(page.locator('body')).toHaveClass(/plain/);
  await expect(page.getByRole('heading', { name: 'ClusterBid', exact: true })).toBeVisible();
  if (browserName !== 'chromium') return;
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
});

test('in the plain page the skip link goes to the words', async ({ page, browserName }) => {
  await page.addInitScript(noGl);
  await page.goto('/');
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(page.locator('.skip:focus')).toHaveText('Skip to the words');
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('with the AI switched off, the page says nothing about one and asks the server nothing', async ({ page, request }) => {
  expect(await (await request.get('/')).text()).not.toMatch(/Claude, an AI|Ask the AI/);
  const asked: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('/api/')) asked.push(r.url());
  });
  await pretendCard(page);
  await page.goto('/');
  await expect(page.locator('body')).toHaveClass('live');
  await page.locator('#q').fill('why is the sky blue at noon');
  await page.locator('#q').press('Enter');
  await expect(page.locator('#read')).toContainText('Nothing I know matches');
  expect(asked).toEqual([]);
});

test('when a visitor has used up the AI for today, a person is offered and the sand still knows its words', async ({ page }) => {
  await page.route('/', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('<form id="ask"', '<form id="ask" data-ai="on"') });
  });
  await page.route('/api/ask', (route) =>
    route.request().method() === 'GET'
      ? route.fulfill({ json: { on: true, left: true } })
      : route.fulfill({ status: 429, contentType: 'application/x-ndjson', body: `${JSON.stringify({ t: 'end', kind: 'none', no: 'daily', say: 'That is all the AI questions for today.' })}\n` }),
  );
  await pretendCard(page);
  await page.route(/engine/, () => {});
  await page.goto('/');
  await expect(page.locator('body')).toHaveClass('live');
  const say = async (words: string) => {
    await page.locator('#q').fill(words);
    await page.locator('#q').press('Enter');
  };
  await say('Write me a poem about sand');
  await page.getByRole('button', { name: 'Ask the AI' }).click();
  await expect(page.locator('#read')).toContainText('all the AI questions for today');
  await expect(page.getByRole('button', { name: 'Ask again' })).toHaveCount(0);
  await expect(page.locator('#choice button')).toHaveText(['Write to Abhishek']);
  await say('truck');
  await expect(page).toHaveURL(/#neev$/);
  await say('write OM');
  await expect(page).toHaveURL(/#say$/);
  await say('Write me a poem about sand');
  await page.getByRole('button', { name: 'Write to Abhishek' }).click();
  await expect(page).toHaveURL(/#contact$/);
});

test('on a phone the menu starts with Services and Contact, both inside the screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await pretendCard(page);
  await page.route(/engine/, () => {});
  await page.goto('/');
  await expect(page.locator('body')).toHaveClass('live');
  const nav = page.locator('#dock nav');
  const links = nav.locator('a');
  const info = await links.evaluateAll((els) =>
    els.map((el) => ({ text: el.textContent?.trim() ?? '', href: el.getAttribute('href') ?? '' })),
  );
  expect(info.slice(0, 2).map((l) => l.text)).toEqual(['Services', 'Contact']);
  expect(new Set(info.map((l) => l.href)).size).toBe(info.length);
  expect(new Set(info.map((l) => l.text)).size).toBe(info.length);
  expect(await nav.evaluate((el) => el.scrollLeft)).toBe(0);
  for (const index of [0, 1]) {
    const box = (await links.nth(index).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    expect(box.y + box.height).toBeLessThanOrEqual(844);
  }
});

test.describe('the sand', () => {
  // A small software-drawn run costs minutes on the other projects and shows nothing new.
  test.skip(({ browserName, viewport }) => browserName !== 'chromium' || viewport?.width !== 1440);

  test('arrives after the words, with no complaint from the security policy', async ({ page }) => {
    test.slow();
    const complaints: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') complaints.push(m.text());
    });
    await pretendCard(page);
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    // the engine either stands, or finds the device too slow and leaves the words alone
    await expect(page.locator('#matter.on, #matter[hidden], body.nogl').first()).toBeAttached({ timeout: 60_000 });
    const [engine, loaded] = await page.evaluate(() => [
      performance.getEntriesByType('resource').find((entry) => entry.name.includes('/js/engine'))?.startTime ?? 0,
      (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).loadEventStart,
    ]);
    expect(engine).toBeGreaterThanOrEqual(loaded!);
    expect(complaints.filter((text) => /content security|refused/i.test(text))).toEqual([]);
  });

  test('the question box and the list work from the keyboard, before the sand is there', async ({ page }) => {
    await pretendCard(page);
  await page.route(/engine/, () => {}); // never answered: a slow line, not a broken one
    await page.goto('/#work');
    await expect(page.locator('#p-work')).toHaveClass(/on/);
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#q')).toBeFocused();
    await page.keyboard.type('truck');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#neev$/);
  });

  test('with reduced motion it makes one still picture', async ({ page }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?debug');
    await expect(page.locator('#matter.on, #matter[hidden], body.nogl').first()).toBeAttached({ timeout: 60_000 });
    if (await page.locator('body.nogl, #matter[hidden]').count()) return;
    expect(await page.evaluate(() => (window as unknown as { dbg: { calm: boolean } }).dbg.calm)).toBe(true);
  });
});
