import type { Page } from '@playwright/test';

/** Say yes the first time the page asks for a graphics card. The engine asks again when it draws, and gets the true answer. */
export const pretendCard = (page: Page) =>
  page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    let asked = false;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...about: unknown[]) {
      if (about[0] !== 'webgl2' || asked) return Reflect.apply(real, this, about);
      asked = true;
      return { RENDERER: 0, getExtension: () => null, getParameter: () => 'a card' };
    } as typeof real;
  });
