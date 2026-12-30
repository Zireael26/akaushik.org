/**
 * What this site changes in the sand, kept apart from the sand itself so a new version can be
 * copied in with scripts/sync-sand.mjs. A change that no longer finds its place stops the build
 * and says which one, instead of shipping a half-changed page.
 */
type Change = { why: string; find: string | RegExp; put: string; optional?: true };

function apply(text: string, changes: Change[], file: string): string {
  return changes.reduce((now, { why, find, put, optional }) => {
    const found = typeof find === 'string' ? now.includes(find) : find.test(now);
    if (!found) {
      if (optional) return now;
      throw new Error(`sand-adapt: ${file} has changed. No place found for: ${why}`);
    }
    return typeof find === 'string' ? now.replaceAll(find, () => put) : now.replace(find, () => put);
  }, text);
}

export function adaptMain(text: string, tail: string): string {
  const changed = apply(
    text,
    [
      {
        why: 'loose sand stops at the line under the name (the h1 is the name itself here)',
        find: "$('#p-name h1')",
        put: "$('#p-name .line')",
      },
      {
        why: 'the sand arrives late, so it must not take the keyboard focus',
        find: /if \([^;{}]*id === 'name'\) \$\('#q'\)\.focus\([^;]*\);/,
        put: '',
        optional: true,
      },
    ],
    'js/main.js',
  );
  return `${changed}\n${tail}`;
}

/** Links in answers stay on this site, and an essay is called by its own title, read from the post. */
export function adaptLinks(text: string, titles: Record<string, string>, merged: Readonly<Record<string, string>>): string {
  const changed = apply(
    text,
    [{ why: 'links stay on this site', find: /export const SITE = '[^']*'/, put: "export const SITE = ''" }],
    'js/links.js',
  );
  return `${changed}
const TITLES = ${JSON.stringify(titles)}, MERGED = ${JSON.stringify(merged)};
for (const [id, link] of Object.entries(LINKS)) {
  const [, slug] = link.url.match(/^\\/writing\\/(.+)$/) || [];
  if (!slug) continue;
  const now = MERGED[slug] ?? slug;
  if (TITLES[now]) LINKS[id] = { label: TITLES[now], url: '/writing/' + now };
  else delete LINKS[id];
}
`;
}

/** The services panel gets a glass of chai, which the engine can already build. */
export function adaptWorker(text: string): string {
  return `${text}\nSHAPES.services = SHAPES.chai;\n`;
}

/** The page font is ours (subset, preloaded); the Devanagari one is fetched only if it is needed. */
export function sandCss(text: string, fonts: string): string {
  return text
    .replace(/@font-face\{font-family:"Anek Latin"[^}]*\}/, '')
    .replaceAll('url(fonts/', `url(${fonts}`);
}

const WORK: Record<string, [slug: string, name: string]> = {
  neev: ['neev', 'Neev'],
  vericite: ['vericite', 'VeriCite'],
  bluehost: ['bluehost-agents', 'Bluehost AI Builder'],
  curat: ['curat-money', 'curat.money'],
  trellis: ['trellis', 'Trellis'],
  effisite: ['effisite', 'EffiSite'],
  clusterbid: ['clusterbid', 'ClusterBid'],
};

function between(html: string, start: RegExp, end: string, what: string): string {
  const open = start.exec(html);
  const from = open ? open.index + open[0].length : -1;
  const to = open ? html.indexOf(end, from) : -1;
  if (from < 0 || to < 0) throw new Error(`sand-adapt: index.html has no ${what}`);
  return html.slice(from, to).trim();
}

/** The front page's words, taken from the sand's own page, so both always say the same. */
export function frontWords(html: string, main: string) {
  const panels: Record<string, string> = {};
  for (const [, id, inner] of html.matchAll(/<article id="p-([a-z]+)"[^>]*>([\s\S]*?)<\/article>/g)) {
    panels[id!] = inner!.trim();
  }
  for (const id of ['name', 'work', 'about', 'contact', 'studios', 'private', ...Object.keys(WORK)]) {
    if (!panels[id]) throw new Error(`sand-adapt: index.html has no panel "${id}"`);
  }
  for (const [id, [slug, name]] of Object.entries(WORK)) {
    if (!panels[id]!.includes(`/work/${slug}`)) {
      panels[id] += `<p><a class="more" href="/work/${slug}">More about ${name}</a></p>`;
    }
  }
  panels.work = panels
    .work!.replace('>rules and gates for coding agents<', '>my open-source rules and gates for coding agents<');
  // No source for "most of them", so the sentence stays off the site until the sand drops it too.
  panels.neev = panels.neev!.replace(/ ?India has roughly 63 million small businesses[^.]*\./, '');
  const line = panels
    .name!.replace(/<span class="vh">[\s\S]*?<\/span>/, '')
    .match(/<(?:h1|p class="line")[^>]*>([\s\S]*?)<\/(?:h1|p)>/g)
    ?.map((tag) => tag.replace(/<[^>]+>/g, '').trim())
    .find((words) => words && words !== 'Abhishek Kaushik');
  if (!line) throw new Error('sand-adapt: index.html has no line under the name');
  const hello = /const hello = \(?id\)? => id === 'name' \? '((?:[^'\\]|\\.)+)'/.exec(main)?.[1];
  if (!hello) throw new Error('sand-adapt: main.js has no first words for the name');
  const nav = between(html, /<nav aria-label="Everything it can build">/, '</nav>', 'list of scenes');
  return {
    line,
    hello,
    panels,
    nav: nav.includes('#services')
      ? nav
      : nav.replace('<a href="#about">', '<a href="#services">Services</a><a href="#about">'),
  };
}
