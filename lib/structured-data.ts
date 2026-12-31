// Schema.org JSON-LD generators. Trellis web-seo.md is wary of JSON-LD
// unless it earns a rich result we actually want — the five shapes here all
// do: Person (knowledge panel), Organization (brand panel + sitelinks),
// WebSite (sitelinks search box / site name), Article (article rich result
// in Search + Discover), BreadcrumbList (detail-page hierarchy). Stable @id URIs let the graphs cross-reference
// across pages so Google can unify Person ↔ Author ↔ Publisher.
//
// Single source of truth — every JSON-LD island on the site flows through
// here so the Person profile (sameAs, image, jobTitle) cannot drift between
// the home page and the writing index.

import type { CaseStudyFrontmatter, WritingFrontmatter } from './content';
import { canonical, CANONICAL_ORIGIN } from './canonical';
import { shareImage } from './images';
import { EMAIL, NAME, PROFILES } from './profile';

export const SITE_URL = CANONICAL_ORIGIN;
export const PERSON_ID = `${SITE_URL}/#person`;
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOGO_ID = `${SITE_URL}/#logo`;

const PERSON_NAME = NAME;
const PERSON_IMAGE = `${SITE_URL}/images/about/abhishek.webp`;
const ORG_LOGO = `${SITE_URL}${shareImage('home')}`;
const SAME_AS = PROFILES.map((profile) => profile.href);

type JsonLdNode = Record<string, unknown>;

export function personNode(): JsonLdNode {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: PERSON_NAME,
    url: SITE_URL,
    image: PERSON_IMAGE,
    jobTitle: 'AI Engineer',
    description:
      'AI engineer based in India. Builds AI systems for businesses that haven’t met AI yet.',
    email: `mailto:${EMAIL}`,
    knowsAbout: ['AI engineering', 'AI agents', 'retrieval', 'platform engineering'],
    sameAs: SAME_AS,
    worksFor: { '@id': ORG_ID },
  };
}

export function organizationNode(): JsonLdNode {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'akaushik.org',
    alternateName: 'Abhishek Kaushik, AI engineer',
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      '@id': LOGO_ID,
      url: ORG_LOGO,
      contentUrl: ORG_LOGO,
      width: 1200,
      height: 630,
      caption: 'akaushik.org',
    },
    image: { '@id': LOGO_ID },
    founder: { '@id': PERSON_ID },
    sameAs: SAME_AS,
    owns: [
      {
        '@type': 'SoftwareApplication',
        name: 'Neev',
        url: 'https://onneev.com',
        applicationCategory: 'BusinessApplication',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'VeriCite',
        url: 'https://vericite.ai',
        applicationCategory: 'EducationalApplication',
      },
      {
        '@type': 'SoftwareApplication',
        name: 'EffiSite',
        url: 'https://geteffisite.com',
        applicationCategory: 'BusinessApplication',
      },
    ],
  };
}

export function websiteNode(): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_URL,
    name: 'akaushik.org',
    description:
      'The site of Abhishek Kaushik, an AI engineer based in India.',
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/.well-known/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

// Root layout islands. Three graphs flattened into a single @graph so the
// page emits one <script> tag and Google's parser sees one document.
export function siteGraph(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@graph': [personNode(), organizationNode(), websiteNode()],
  };
}

export function breadcrumbGraph(
  section: 'work' | 'writing',
  slug: string,
  title: string,
): JsonLdNode {
  const sectionName = section === 'work' ? 'Work' : 'Writing';
  const sectionUrl = canonical(`/${section}`);
  const pageUrl = canonical(`/${section}/${slug}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: canonical('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: sectionName,
        item: sectionUrl,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: pageUrl,
      },
    ],
  };
}

// /about: a page about the person, pointing at the same Person node.
export function profileGraph(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${canonical('/about')}#page`,
    url: canonical('/about'),
    mainEntity: { '@id': PERSON_ID },
    inLanguage: 'en',
  };
}

// Article — writing detail page.
export function articleGraph(slug: string, fm: WritingFrontmatter): JsonLdNode {
  const url = `${SITE_URL}/writing/${slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: fm.title,
    description: fm.dek,
    datePublished: fm.date,
    dateModified: fm.updated ?? fm.date,
    author: { '@id': PERSON_ID },
    publisher: { '@id': ORG_ID },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage: 'en',
    image: `${SITE_URL}${shareImage(slug)}`,
  };
}

// Case study — modelled as Article with `articleSection: 'Case study'`
// rather than CreativeWork, because Article is what earns rich results in
// Search. The semantic loss is small and the SEO win is real.
export function caseStudyGraph(slug: string, fm: CaseStudyFrontmatter): JsonLdNode {
  const url = `${SITE_URL}/work/${slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#case-study`,
    headline: fm.title,
    description: fm.dek,
    articleSection: 'Case study',
    dateModified: fm.updated,
    author: { '@id': PERSON_ID },
    publisher: { '@id': ORG_ID },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    inLanguage: 'en',
    image: `${SITE_URL}${shareImage(slug)}`,
    about: { '@type': 'Thing', name: fm.title, ...(fm.site ? { url: fm.site } : {}) },
  };
}

// JSON.stringify, then neutralise the `</script>` sequence and HTML escapes
// that would let user-controlled strings break out of the <script> tag.
// Inputs here are all author-controlled, but this is a one-liner and the
// default is "be paranoid in HTML contexts".
export function jsonLdString(node: JsonLdNode): string {
  return JSON.stringify(node)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
