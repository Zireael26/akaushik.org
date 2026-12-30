import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { pretendCard } from './card';

const READING = ['/work', '/work/neev', '/work/trellis', '/writing', '/writing/trellis', '/writing/micrograd-makemore', '/about', '/api/docs', '/no-such-page'];
const PAGES = ['/', ...READING];

/** Everything the browser complains about, and every address it asks for outside the site. */
function watch(page: Page) {
  const complaints: string[] = [];
  const outside: string[] = [];
  page.on('console', (message) => {
    // a page that is meant to be missing logs its own 404
    if (message.type() === 'error' && !/status of 404/.test(message.text())) complaints.push(message.text());
  });
  page.on('pageerror', (error) => complaints.push(error.message));
  page.on('request', (request) => {
    const { protocol, hostname } = new URL(request.url());
    if (protocol.startsWith('http') && !['localhost', '127.0.0.1', new URL(page.url() || 'http://localhost').hostname].includes(hostname)) outside.push(request.url());
  });
  return { complaints, outside };
}

for (const path of PAGES) {
  test(`${path} is whole: one heading, its own words, no React, nothing from outside`, async ({ page }) => {
    const seen = watch(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(path === '/no-such-page' ? 404 : 200);
    const csp = (await response!.allHeaders())['content-security-policy'] ?? '';
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
    expect(nonce, 'the page has a script nonce').toBeTruthy();

    const html = await response!.text();
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html, 'no React is sent (ADR-0026)').not.toMatch(/_next\/static|__NEXT_DATA__|self\.__next/);
    for (const [tag] of html.matchAll(/<script(?![^>]*ld\+json)[^>]*>/g)) expect(tag).toContain(`nonce="${nonce}"`);
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      expect(() => JSON.parse(json!)).not.toThrow();
    }
    if (path !== '/no-such-page') {
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://akaushik.org${path === '/' ? '' : path}`);
      const share = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect((await page.request.get(new URL(share!).pathname)).headers()['content-type']).toBe('image/jpeg');
    }
    await page.waitForLoadState('load');
    expect(seen.complaints).toEqual([]);
    expect(seen.outside).toEqual([]);
  });
}

test.describe('fits', () => {
  for (const [width, height] of [[320, 640], [390, 844], [740, 360], [768, 1024], [1440, 900], [2560, 1300]] as const) {
    test(`every page fits ${width} by ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const path of PAGES) {
        await page.goto(path);
        const over = await page.evaluate(() => {
          const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          return wide > 0 ? wide : 0;
        });
        expect(over, `${path} is wider than the screen`).toBe(0);
      }
    });
  }
});

test('reading pages pass axe at AA, wide and narrow', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the rules read the page, not the engine');
  test.slow();
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of READING) {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(violations.map((v) => `${path} ${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
    }
  }
});

test('every link inside the site opens', async ({ page, request, browserName }, info) => {
  test.skip(browserName !== 'chromium' || info.project.name !== 'chromium-desktop', 'once is enough');
  test.slow();
  const waiting = ['/'];
  const known = new Set(waiting);
  while (waiting.length > 0) {
    const path = waiting.pop()!;
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    if (!(response.headers()['content-type'] ?? '').includes('text/html')) continue;
    await page.setContent(await response.text());
    const next = await page.locator('a[href^="/"]').evaluateAll((links) => links.map((a) => a.getAttribute('href')!.split('#')[0]!));
    for (const href of next) if (href && !known.has(href)) waiting.push(...(known.add(href), [href]));
  }
  expect([...known].filter((path) => path.startsWith('/work/')).length).toBe(7);
  expect([...known].filter((path) => path.startsWith('/writing/')).length).toBeGreaterThanOrEqual(12);
});

test('a post shows its line once, its dates, two more posts and its project', async ({ page }) => {
  await page.goto('/writing/trellis-loop-era');
  const line = (await page.locator('.lede').textContent())!;
  expect((await page.locator('main').textContent())!.split(line)).toHaveLength(2);
  await expect(page.locator('main')).toContainText(/updated \d{1,2} \w+ 2026/);
  await expect(page.locator('.onward a[href^="/writing/"]')).toHaveCount(2);
  await expect(page.locator('.onward a[href^="/work/"]')).toHaveCount(1);
  const graph = (await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n');
  expect(graph).toContain('"@type":"Article"');
  expect(graph).toContain('"dateModified":"2026-12-31');
});

for (const slug of ['best-practices-into-trellis', 'trellis-1-0-rc', 'process-gate-stack-profiles']) {
  test(`${slug} moved for good`, async ({ request }) => {
    for (const end of ['', '.md']) {
      const response = await request.get(`/writing/${slug}${end}`, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      expect(response.headers()['location']).toMatch(new RegExp(`/writing/trellis${end.replace('.', '\\.')}$`));
    }
  });
}

test('only llms-full.txt asks Googlebot to stay out', async ({ request }) => {
  expect((await request.get('/llms-full.txt')).headers()['x-robots-tag']).toBe('googlebot: noindex');
  for (const path of ['/llms.txt', '/writing/trellis', '/']) {
    expect((await request.get(path)).headers()['x-robots-tag'] ?? '', path).not.toContain('googlebot');
  }
});

test('the skip link comes first and goes to the words', async ({ page, browserName }) => {
  await page.goto('/writing/trellis');
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  const skip = page.locator('.skip');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test.describe('counting visits', () => {
  /** The card is silent on a local address unless the page asks for it. */
  async function withCard(page: Page, path = '/work') {
    const asked: string[] = [];
    await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => {
      asked.push(route.request().url());
      return route.fulfill({ contentType: 'text/javascript', body: '' });
    });
    await page.route(`**${path}`, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace(' data-id="G-', ' data-local="on" data-id="G-') });
    });
    await page.goto(path);
    return asked;
  }

  test('asks Google for nothing until the answer is yes', async ({ page }) => {
    const asked = await withCard(page);
    await expect(page.getByRole('region', { name: 'Analytics preferences' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(asked).toEqual([]);
    await page.getByRole('button', { name: 'Yes', exact: true }).click();
    await expect.poll(() => asked.length).toBe(1);
    await page.reload();
    await expect(page.getByRole('region', { name: 'Analytics preferences' })).toHaveCount(0);
    await expect.poll(() => asked.length).toBe(2);
  });

  test('remembers a no, and the footer can ask again', async ({ page }) => {
    const asked = await withCard(page);
    await page.getByRole('button', { name: 'No', exact: true }).click();
    await page.reload();
    await expect(page.getByRole('region', { name: 'Analytics preferences' })).toHaveCount(0);
    expect(asked).toEqual([]);
    await page.getByRole('link', { name: 'Privacy choices' }).click();
    await expect(page.getByRole('button', { name: 'Yes', exact: true })).toBeFocused();
  });

  test('on a phone the front page opens without it, and it covers no words when it comes', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await pretendCard(page);
    await page.route(/engine/, () => {}); // never answered, so a test machine without a graphics card keeps this layout
    const asked = await withCard(page, '/');
    const card = page.getByRole('region', { name: 'Analytics preferences' });
    await page.waitForLoadState('load');
    await expect(page.locator('body')).toHaveClass('live');
    await expect(card).toHaveCount(0);
    await page.locator('#matter').dispatchEvent('pointerdown');
    await expect(card).toBeVisible();
    const box = (await card.boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(46);
    for (const words of ['header .home', '#plain', '#p-name .lead', '#ask', '#dock nav']) {
      const other = (await page.locator(words).boundingBox())!;
      expect(box.y + box.height <= other.y + 1 || other.y + other.height <= box.y + 10, words).toBe(true);
    }
    expect(asked).toEqual([]);
  });

  test('"Text only" before an answer keeps the line clear of the last words', async ({ page }) => {
    await pretendCard(page);
    await page.route(/engine/, () => {});
    await withCard(page, '/');
    await page.waitForLoadState('load');
    await expect(page.locator('body')).toHaveClass('live');
    await page.locator('#matter').dispatchEvent('pointerdown'); // on a small screen the question waits for this
    const card = page.getByRole('region', { name: 'Analytics preferences' });
    await expect(card).toBeVisible();
    await page.locator('#plain').click();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const box = (await card.boundingBox())!;
    const last = (await page.locator('footer').getByRole('link', { name: 'Privacy choices' }).boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(box.y + 1);
  });

  test('on a phone it is one thin line under a page of words', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await withCard(page, '/writing/trellis');
    const box = (await page.getByRole('region', { name: 'Analytics preferences' }).boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(46);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    const last = (await page.getByRole('link', { name: 'Privacy choices' }).boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(box.y + 1);
  });
});
