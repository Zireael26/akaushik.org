import type { InferGetServerSidePropsType, PageConfig } from 'next';
import { Page } from '@/components/Page';
import { ABOUT_LINE, ABOUT_PARAGRAPHS } from '@/lib/about';
import { EMAIL, NAME, PROFILES } from '@/lib/profile';
import { withNonce } from '@/lib/render';
import { SERVICES, SERVICES_HEADING, SERVICES_INTRO } from '@/lib/services';
import { profileGraph } from '@/lib/structured-data';

/** Nothing here needs React in the browser, so none is sent (ADR-0026). */
export const config: PageConfig = { unstable_runtimeJS: false };

const DESCRIPTION =
  'Abhishek Kaushik is an AI engineer based in India, with about six years in AI and platform engineering. What I do and how to reach me.';

export const getServerSideProps = withNonce(() => ({}));

/** lib/about.ts keeps its links in Markdown, because llms-full.txt serves the same words. */
function withLinks(text: string) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    return link ? (
      <a key={i} href={link[2]}>
        {link[1]}
      </a>
    ) : (
      part
    );
  });
}

export default function About({ nonce }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <Page
      nonce={nonce}
      here="/about"
      className="about"
      graphs={[profileGraph()]}
      meta={{ title: 'About', description: DESCRIPTION, path: '/about', image: 'about' }}
    >
      <div className="me">
        <div>
          <h1>{NAME}</h1>
          <p className="lede">{ABOUT_LINE}</p>
          <div className="prose">
            {ABOUT_PARAGRAPHS.map((text) => (
              <p key={text}>{withLinks(text)}</p>
            ))}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/about/abhishek.webp" width={768} height={960} alt="Abhishek Kaushik, in a black shirt and glasses" />
      </div>
      <section id="services" className="services">
        <h2>{SERVICES_HEADING}</h2>
        <p>{SERVICES_INTRO}</p>
        <dl>
          {SERVICES.map((service) => (
            <div key={service.title}>
              <dt>{service.title}</dt>
              <dd>{service.body}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section id="contact" className="contact">
        <h2>Contact</h2>
        <p>Tell me what your business does on paper today. I’ll tell you plainly whether AI would help.</p>
        <p className="mail">
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
        <ul>
          {PROFILES.map((profile) => (
            <li key={profile.site}>
              <a href={profile.href} rel="me">
                {profile.handle}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
