import { expect, test, type Page } from '@playwright/test';
import { pretendCard } from './card';

/** How the front page's engine behaves when things go wrong. "grains" keeps it small enough to draw without a graphics card. */
type Dbg = {
  calm: boolean;
  M: { ballOn: boolean; held: boolean; r: { info: { memory: { textures: number; geometries: number } }; getContext(): WebGL2RenderingContext }; dispose(): void } | null;
  Q: { sink: boolean; level: number };
  go(id: string): Promise<void>;
  snd: { c: AudioContext } | null;
};
const dbg = <T>(page: Page, read: (d: Dbg) => T) => page.evaluate(`(${read.toString()})(window.dbg)`) as Promise<T>;

test.skip(({ browserName, viewport }) => browserName !== 'chromium' || viewport?.width !== 1440);
test.describe.configure({ timeout: 90_000 });
if (process.platform === 'darwin') test.use({ launchOptions: { args: ['--use-angle=metal', '--enable-gpu'] } });

async function open(page: Page, path = '/?debug&grains=64') {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(path);
  await expect(page.locator('#matter.on, #matter[hidden], body.nogl').first()).toBeAttached({ timeout: 60_000 });
  test.skip((await page.locator('body.nogl, #matter[hidden]').count()) > 0, 'no graphics card on this machine');
  return errors;
}
const drop = (page: Page) => dbg(page, (d) => d.M!.r.getContext().getExtension('WEBGL_lose_context')!.loseContext());

test('the list of work answers a pointer and the keyboard before the sand is there', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await pretendCard(page);
  await page.route(/engine/, () => {});
  await page.goto('/#work');
  const link = page.locator('#p-work .list a').nth(1);
  await link.hover();
  await link.focus();
  await page.locator('#q').focus();
  await page.mouse.move(5, 5);
  expect(errors).toEqual([]);
});

test('with reduced motion, a dropped graphics card brings the picture back, still at rest', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await open(page);
  await drop(page);
  await expect(page.locator('#matter.on')).toHaveCount(0);
  await expect(page.locator('#matter.on')).toBeAttached({ timeout: 30_000 });
  expect(await dbg(page, (d) => [d.calm, d.M!.ballOn])).toEqual([true, false]);
  expect(errors).toEqual([]);
});

test('a device slowed to one picture at a time stays that way after the card drops', async ({ page }) => {
  await open(page);
  await dbg(page, (d) => {
    d.Q.level = 0;
    d.Q.sink = true;
    return d.go('neev');
  });
  await expect.poll(() => dbg(page, (d) => d.calm)).toBe(true);
  await drop(page);
  await expect(page.locator('#matter.on')).toHaveCount(0);
  await expect(page.locator('#matter.on')).toBeAttached({ timeout: 30_000 });
  await page.locator('#matter').dispatchEvent('pointermove', { pointerType: 'mouse', clientX: 700, clientY: 300 });
  expect(await dbg(page, (d) => [d.M!.ballOn, d.M!.held])).toEqual([false, false]);
});

test('a still picture does not promise a ball or arrow keys, and follows the setting when it changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  const sand = page.locator('#matter');
  await expect(sand).toHaveAttribute('tabindex', '-1');
  await expect(sand).not.toHaveAttribute('aria-label', /ball|arrow/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(sand).toHaveAttribute('aria-label', /arrow keys/);
  expect(await dbg(page, (d) => d.calm)).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => dbg(page, (d) => d.calm)).toBe(true);
});

test('letting go of the engine frees what it held on the graphics card', async ({ page }) => {
  await page.addInitScript(() => {
    const held: Record<string, number> = {};
    const gl = WebGL2RenderingContext.prototype as unknown as Record<string, (...args: unknown[]) => unknown>;
    for (const kind of ['Texture', 'Framebuffer', 'Renderbuffer', 'Buffer', 'Program']) {
      const make = gl[`create${kind}`]!;
      const free = gl[`delete${kind}`]!;
      const live = new Set<unknown>();
      gl[`create${kind}`] = function (...args) {
        const thing = make.apply(this, args);
        live.add(thing);
        held[kind] = live.size;
        return thing;
      };
      gl[`delete${kind}`] = function (...args) {
        live.delete(args[0]);
        held[kind] = live.size;
        return free.apply(this, args);
      };
    }
    Object.assign(window, { held });
  });
  await open(page);
  const held = () => page.evaluate(() => ({ ...(window as unknown as { held: Record<string, number> }).held }));
  const before = await held();
  // counted in the same breath: the page still thinks it has an engine, and its next frame would fill it again
  const after = await page.evaluate(() => {
    const { dbg: d, held: now } = window as unknown as { dbg: Dbg; held: Record<string, number> };
    d.M!.dispose();
    return { ...now };
  });
  expect(before.Texture).toBeGreaterThan(10);
  // three.js itself keeps four one-pixel textures and three empty framebuffers for as long as the canvas lives
  expect(after).toEqual({ Texture: 4, Framebuffer: 3, Renderbuffer: 0, Buffer: 0, Program: 0 });
});

test('"Text only" stops the sound and the question, and giving up lets the engine go', async ({ page }) => {
  await open(page);
  await page.locator('#sound').click();
  await expect.poll(() => dbg(page, (d) => d.snd?.c.state)).toBe('running');
  await page.locator('#plain').click();
  await expect.poll(() => dbg(page, (d) => d.snd?.c.state)).toBe('suspended');
  await page.locator('#plain').click();
  await expect.poll(() => dbg(page, (d) => d.snd?.c.state)).toBe('running');
  for (let i = 0; i < 4; i++) {
    await expect(page.locator('#matter.on, #matter[hidden]').first()).toBeAttached({ timeout: 30_000 });
    if (await page.locator('#matter[hidden]').count()) break;
    await page.evaluate(() => Object.assign(window, { before: (window as unknown as { dbg: Dbg }).dbg.M }));
    await drop(page);
    await page.waitForFunction(() => {
      const { dbg: now, before } = window as unknown as { dbg: Dbg; before: Dbg['M'] };
      return now.M !== before;
    });
  }
  await expect(page.locator('#matter')).toBeHidden();
  await expect(page.locator('body')).toHaveClass('live');
  expect(await dbg(page, (d) => d.M)).toBeNull();
  await expect.poll(() => dbg(page, (d) => d.snd?.c.state)).toBe('suspended');
});

test('an answer the very first worker cannot shape becomes a simple one, at once', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const post = Worker.prototype.postMessage;
    let failed = false;
    Worker.prototype.postMessage = function (this: Worker, ...args: unknown[]) {
      const job = args[0] as { id: number; shape: string };
      if (failed || job.shape !== 'recipe') return Reflect.apply(post, this, args);
      failed = true;
      this.dispatchEvent(new MessageEvent('message', { data: { id: job.id, error: 'the shape took too long' } }));
    } as typeof post;
  });
  await dbg(page, (d) =>
    void (d.go as (id: string, o: object) => Promise<void>)('recipe', {
      args: { rec: { ground: 'sky', parts: [{ kind: 'box', size: [1, 1, 1], at: [0, 0.5, 0], color: 'leaf' }], moves: [] }, small: false },
    }),
  );
  // well before the ten seconds after which a silent worker is replaced
  await expect.poll(() => page.evaluate(() => (window as unknown as { dbg: { st: { d?: { simple?: boolean } } } }).dbg.st.d?.simple), { timeout: 6000 }).toBe(true);
  await expect(page.locator('#read')).toContainText('a simple heap');
});

test('giving up while the picture is coming back leaves no engine behind', async ({ page }) => {
  await page.addInitScript(() => {
    const made: Worker[] = [];
    const Real = Worker;
    Object.assign(window, {
      made,
      Worker: class extends Real {
        constructor(...about: ConstructorParameters<typeof Worker>) {
          super(...about);
          made.push(this);
        }
      },
    });
  });
  await open(page);
  await drop(page);
  await page.waitForFunction(() => (window as unknown as { dbg: Dbg }).dbg.M === null);
  await page.evaluate(() => (window as unknown as { made: Worker[] }).made[0]!.dispatchEvent(new ErrorEvent('error', { message: 'made up' })));
  await expect(page.locator('#matter')).toBeHidden();
  await expect(page.locator('body')).toHaveClass('live');
  // the picture would have come back a quarter of a second after the drop: give it time to do so by mistake
  const back = page.waitForFunction(() => (window as unknown as { dbg: Dbg }).dbg.M !== null, undefined, { timeout: 2500 });
  await expect(back).rejects.toThrow(/Timeout/);
});

test('an answer that takes too long to shape becomes a simple one', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const post = Worker.prototype.postMessage;
    let first = true;
    Worker.prototype.postMessage = function (this: Worker, ...args: unknown[]) {
      // the first job is never handed over: to the page that is a worker that hangs
      if (first) first = false;
      else Reflect.apply(post, this, args);
    } as typeof post;
  });
  await dbg(page, (d) =>
    void (d.go as (id: string, o: object) => Promise<void>)('recipe', {
      args: { rec: { ground: 'sky', parts: [{ kind: 'box', size: [1, 1, 1], at: [0, 0.5, 0], color: 'leaf' }], moves: [] }, small: false },
    }),
  );
  await expect.poll(() => page.evaluate(() => (window as unknown as { dbg: { st: { d?: { simple?: boolean }; id: string } } }).dbg.st.d?.simple), { timeout: 25_000 }).toBe(true);
});
