import STILLS from './stills.json';

/**
 * One still sand object per project and post, drawn by the engine (scripts/render-stills.mjs).
 * A page without its own picture yet borrows the sheet and pencil.
 */
export type Still = { src: string; srcSet: string; width: number; height: number; alt: string };

const WIDTHS = [480, 720, 960, 1280, 1600] as const;
const pictures: Record<string, { alt: string }> = STILLS;
const known = (id: string) => (Object.hasOwn(pictures, id) ? id : 'writing');

export function still(id: string): Still {
  const name = known(id);
  const at = (width: number) => `/images/sand/${name}-${width}.webp`;
  return {
    src: at(960),
    srcSet: WIDTHS.map((width) => `${at(width)} ${width}w`).join(', '),
    width: 1600,
    height: 1000,
    alt: pictures[name]!.alt,
  };
}

/** 1200 by 630, JPEG, because some sites that show link previews still refuse WebP. */
export function shareImage(id: string): string {
  return `/images/sand/${known(id)}-share.jpg`;
}
