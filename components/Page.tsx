import Head from 'next/head';
import type { ReactNode } from 'react';
import { canonical, CANONICAL_ORIGIN } from '@/lib/canonical';
import { shareImage } from '@/lib/images';
import { EMAIL, NAME, PROFILES, X_HANDLE } from '@/lib/profile';
import { FONT, PAGE_CSS, VISIT_JS } from '@/lib/site-assets.generated';
import { jsonLdString, siteGraph } from '@/lib/structured-data';

const ANALYTICS_ID = 'G-3SX2Q0SFD7';
// Cloudflare already adds its own counter to the pages of this zone, on its side, and that one sets no cookies.
// Set this token only after switching that off, or every visit is counted twice.
const CF_BEACON_TOKEN = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

export type Meta = {
  /** Without the name at the end; that is added. The front page passes its whole title. */
  title: string;
  fullTitle?: true;
  description: string;
  path: string;
  /** Which still to share: a slug, or "home". */
  image: string;
  hidden?: boolean;
  published?: string;
  changed?: string;
  markdown?: string;
};

/** Everything in <head>. The CSS is small, so it is sent with the page and nothing waits for it. */
export function PageHead({ meta, css = PAGE_CSS, graphs = [] }: { meta: Meta; css?: string; graphs?: object[] }) {
  const title = meta.fullTitle ? meta.title : `${meta.title} · ${NAME}`;
  const url = meta.path === '/' ? CANONICAL_ORIGIN : canonical(meta.path);
  const image = canonical(shareImage(meta.image));
  const article = meta.published !== undefined;
  return (
    <Head>
      <title>{title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <link rel="preload" href={FONT} as="font" type="font/woff2" crossOrigin="anonymous" />
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <meta name="description" content={meta.description} />
      {meta.hidden ? null : <link rel="canonical" href={url} />}
      <meta name="robots" content={meta.hidden ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'} />
      <meta name="author" content={NAME} />
      <meta property="og:type" content={article ? 'article' : 'website'} />
      <meta property="og:site_name" content="akaushik.org" />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      {meta.hidden ? null : <meta property="og:url" content={url} />}
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      {article ? <meta property="article:published_time" content={meta.published} /> : null}
      {article ? <meta property="article:modified_time" content={meta.changed} /> : null}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:creator" content={X_HANDLE} />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={image} />
      <meta name="theme-color" content="#e4e8e8" />
      <meta name="color-scheme" content="light" />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link rel="alternate icon" href="/favicon.ico" sizes="32x32" />
      <link rel="alternate" type="application/atom+xml" title="Abhishek Kaushik: writing" href="/feed.xml" />
      {meta.markdown ? <link rel="alternate" type="text/markdown" href={meta.markdown} /> : null}
      <link rel="describedby" type="text/markdown" href="/llms.txt" />
      <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
      {[siteGraph(), ...graphs].map((graph, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(graph as Record<string, unknown>) }}
        />
      ))}
    </Head>
  );
}

/** The consent card, and Cloudflare's counter when it is switched on. */
export function VisitScripts({ nonce }: { nonce: string }) {
  return (
    <>
      <script nonce={nonce} src={VISIT_JS} data-id={ANALYTICS_ID} data-local={process.env.VISIT_CARD_LOCAL || undefined} defer />
      {CF_BEACON_TOKEN ? (
        <script
          nonce={nonce}
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: CF_BEACON_TOKEN })}
          defer
        />
      ) : null}
    </>
  );
}

const NAV = [
  { href: '/work', label: 'Work' },
  { href: '/writing', label: 'Writing' },
  { href: '/about', label: 'About' },
  { href: '/about#contact', label: 'Contact' },
] as const;

export function SiteNav({ here }: { here?: string }) {
  return (
    <nav className="site" aria-label="Main">
      <ul>
        {NAV.map((item) => (
          <li key={item.href}>
            <a href={item.href} aria-current={here === item.href ? 'page' : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="site">
      <p className="mail">
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
      <ul>
        {PROFILES.map((profile) => (
          <li key={profile.site}>
            <a href={profile.href} rel="me">
              {profile.site}
            </a>
          </li>
        ))}
        <li>
          <a href="https://learn.akaushik.org">Learn</a>
        </li>
        <li>
          <a href="https://friendsof.akaushik.org">Friends</a>
        </li>
        <li>
          <a href="/feed.xml">Feed</a>
        </li>
        <li>
          <a href="/api/docs">API</a>
        </li>
        <li>
          <a href="/analytics-privacy.txt" data-privacy-choices="">
            Privacy choices
          </a>
        </li>
      </ul>
    </footer>
  );
}

/** A reading page: header, words, footer. */
export function Page({
  meta,
  graphs,
  nonce,
  here,
  className,
  children,
}: {
  meta: Meta;
  graphs?: object[];
  nonce: string;
  here?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHead meta={meta} graphs={graphs} />
      <a className="skip" href="#main">
        Skip to the words
      </a>
      <header className="site">
        <a className="home" href="/">
          {NAME}
        </a>
        <SiteNav here={here} />
      </header>
      <main id="main" className={className}>
        {children}
      </main>
      <SiteFooter />
      {nonce ? <VisitScripts nonce={nonce} /> : null}
    </>
  );
}
