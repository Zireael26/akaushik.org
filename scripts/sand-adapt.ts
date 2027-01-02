/**
 * What the site adds when it bundles the sand. `sand/` in this repository is the only source of the
 * sand, so a fix to the sand itself goes there. What is here ties it to this site's own pages. A change
 * that no longer finds its place stops the build and says which one.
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

export function adaptMain(text: string, head: string, tail: string): string {
  const changed = apply(
    text,
    [
      {
        why: 'the page does not take the keyboard focus when it opens',
        find: /if \([^;{}]*id === 'name'[^;{}]*\) \$\('#q'\)\.focus\([^;]*\);/,
        put: '',
      },
      {
        why: 'the site adds a scene of its own',
        find: 'SCENES.recipe0 = SCENES.recipe; };',
        put: 'SCENES.recipe0 = SCENES.recipe; siteScenes(SCENES); };',
      },
      {
        why: 'the sheet shows the first post in this page’s own list',
        find: "$('[data-title]')?.dataset.title",
        put: "$('#p-writing a[data-post]')?.dataset.post",
      },
      {
        why: 'an unsure answer says what the sand does',
        find: 'so it won’t hold together. Did you mean',
        put: 'so the sand stays loose. Did you mean',
      },
      {
        why: 'the sand waits until the page has settled',
        find: 'else requestAnimationFrame(() => setTimeout(fetchSand, 0));',
        put: 'else quietly(fetchSand);',
      },
    ],
    'js/main.js',
  );
  return `${head}\n${changed}\n${tail}`;
}

/** The page says whether the AI is switched on. When it is not, nothing is asked of the server at all. */
export function adaptAi(text: string): string {
  return apply(
    text,
    [
      {
        why: 'no request when the AI is off',
        find: 'export async function status() {',
        put: "export async function status() { if (document.querySelector('#ask').dataset.ai !== 'on') return { on: false, left: false };",
      },
    ],
    'js/ai.js',
  );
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
    const more = `<a class="case" href="/work/${slug}">More about ${name}</a>`;
    const link = /<a class="case"[^>]*>[^<]*<\/a>/;
    const panel = panels[id]!;
    if (link.test(panel)) panels[id] = panel.replace(link, more);
    else if (/<a class="out"[^>]*>[^<]*<\/a><\/p>/.test(panel)) panels[id] = panel.replace(/(<a class="out"[^>]*>[^<]*<\/a>)<\/p>/, `$1 ${more}</p>`);
    else panels[id] = `${panel}<p>${more}</p>`;
  }
  for (const id of Object.keys(panels)) {
    panels[id] = panels[id]!
      .replaceAll('href="https://akaushik.org/', 'href="/')
      // the page has to work without scripts: links go to real parts of it, and a name is only a name.
      // client/front-last.js turns both back for the sand.
      .replace(/href="#([a-z]+)"/g, 'href="#p-$1"')
      .replace(/<button type="button" (data-pot="\d+") aria-pressed="false">([^<]*)<\/button>/g, '<span $1>$2</span>');
  }
  panels.work = panels
    .work!.replace('>rules and gates for coding agents<', '>my open-source rules and gates for coding agents<');
  if (/63 million/.test(html)) throw new Error('sand-adapt: the sand says 63 million again, without its year and source');
  const line = /<p class="lead">([^<]+)<\/p>/.exec(panels.name!)?.[1];
  if (!line) throw new Error('sand-adapt: index.html has no line under the name');
  const hello = /const hello = \(?id\)? => id === 'name' \? '((?:[^'\\]|\\.)+)'/.exec(main)?.[1];
  if (!hello) throw new Error('sand-adapt: main.js has no first words for the name');
  const nav = between(html, /<nav aria-label="Everything it can build">/, '</nav>', 'list of scenes');
  const first = '<a href="#contact">';
  if (!nav.includes('#services') && !nav.startsWith(first)) {
    throw new Error('sand-adapt: index.html does not start the list of scenes with Contact');
  }
  return {
    line,
    hello,
    panels,
    nav: nav.includes('#services') ? nav : `<a href="#services">Services</a>${nav}`,
  };
}
