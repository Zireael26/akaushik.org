/**
 * The consent card and Google Analytics. Nothing is fetched from Google until someone says yes,
 * and saying no later removes the cookies. This is the only script on the reading pages.
 */
const STORAGE_KEY = 'akaushik_analytics_consent_v1';
const me = document.currentScript as HTMLScriptElement | null;
const id = me?.dataset.id ?? '';
const nonce = me?.nonce ?? '';

export {};
declare global {
  interface Window {
    [key: `ga-disable-${string}`]: boolean | undefined;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const w = window;
const local = location.hostname === '127.0.0.1' || location.hostname === 'localhost';

let loaded = false;
let opener: HTMLElement | null = null;

function cameFrom(): string {
  try {
    const from = new URL(document.referrer);
    const bare = (host: string) => host.replace(/^www\./, '').toLowerCase();
    return bare(from.hostname) === bare(location.hostname) ? '' : `${from.origin}/`;
  } catch {
    return '';
  }
}

function load(): void {
  if (loaded) return;
  loaded = true;
  // Keep campaign tags and nothing else from the address: no search terms, no fragments.
  const page = new URL(location.pathname, location.origin);
  new URLSearchParams(location.search).forEach((value, key) => {
    if (/^utm_/i.test(key)) page.searchParams.append(key, value);
  });
  // Google also reads the address bar, so clean that too. No page here needs query terms.
  if (location.search !== page.search) {
    history.replaceState(history.state, '', page.pathname + page.search + location.hash);
  }
  w.dataLayer = w.dataLayer ?? [];
  w.gtag = function () {
    // gtag.js needs the arguments object itself
    w.dataLayer!.push(arguments);
  };
  w.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  w.gtag('set', {
    page_location: page.href,
    page_referrer: cameFrom(),
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    allow_enhanced_conversions: false,
  });
  w.gtag('js', new Date());
  w.gtag('config', id);
  const script = document.createElement('script');
  script.async = true;
  script.nonce = nonce;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

function forget(): void {
  const host = location.hostname.replace(/^www\./, '');
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0] ?? '';
    if (!/^_ga(_|$)/.test(name)) continue;
    document.cookie = `${name}=; path=/; max-age=0`;
    document.cookie = `${name}=; path=/; max-age=0; domain=.${host}`;
  }
}

const card = document.createElement('section');
card.className = 'visit-choice';
card.setAttribute('aria-label', 'Analytics preferences');
card.innerHTML = `<p><strong>Can I count this visit?</strong> Google Analytics shows me which pages help. No ads. <a href="/analytics-privacy.txt">Privacy</a></p>
<p><button type="button" data-c="granted">Yes, that’s fine</button><button type="button" data-c="denied">No thanks</button></p>`;

function apply(choice: string | null): void {
  card.remove();
  w[`ga-disable-${id}`] = choice !== 'granted';
  if (choice === 'granted') load();
  else forget();
}

card.addEventListener('click', (event) => {
  const choice = (event.target as Element).closest('button')?.dataset.c;
  if (!choice) return;
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Storage is blocked: the choice holds for this page.
  }
  apply(choice);
  opener?.focus({ preventScroll: true });
});

// Local runs never count anyone, unless a test asks for the card.
if (id && (!local || me?.dataset.local === 'on')) {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLElement>('[data-privacy-choices]');
    if (!link) return;
    event.preventDefault();
    opener = link;
    document.body.append(card);
    card.querySelector('button')?.focus();
  });
  addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) apply(event.newValue);
  });
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Ask on every page.
  }
  if (saved === 'granted' || saved === 'denied') apply(saved);
  else document.body.append(card);
}
