import type { InferGetServerSidePropsType, PageConfig } from 'next';
import { PageHead, SiteFooter, SiteNav, VisitScripts } from '@/components/Page';
import { Title } from '@/components/Title';
import { getWriting } from '@/lib/content';
import { EMAIL, NAME, PROFILES } from '@/lib/profile';
import { withNonce } from '@/lib/render';
import { SERVICES, SERVICES_HEADING, SERVICES_INTRO } from '@/lib/services';
import { FRONT_CSS, FRONT_FIRST, FRONT_LAST, FRONT_WORDS, SAND_MAIN } from '@/lib/site-assets.generated';

/** Nothing here needs React in the browser, so none is sent (ADR-0026). */
export const config: PageConfig = { unstable_runtimeJS: false };

const TITLE = 'Abhishek Kaushik: AI systems for businesses that haven’t met AI yet';
const DESCRIPTION =
  'I’m an AI engineer in India. I build AI that tells you what it knows, and says so when it doesn’t. My work, my writing, and how to reach me.';

export const getServerSideProps = withNonce(() => ({
  /** The same switch the Worker reads (worker/ask.ts). Off: the page asks the server nothing and names no AI. */
  ai: process.env.ASK_AI_ENABLED === 'true',
  posts: getWriting()
    .slice(0, 6)
    .map(({ slug, frontmatter }) => ({ slug, title: frontmatter.title })),
}));

/** Panels the sand's own page already words: scripts/sand-adapt.ts takes them from there. */
function Panel({ id }: { id: keyof typeof FRONT_WORDS.panels }) {
  return <article id={`p-${id}`} dangerouslySetInnerHTML={{ __html: FRONT_WORDS.panels[id] }} />;
}

export default function Home({ posts, ai, nonce }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <>
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: FRONT_FIRST }} suppressHydrationWarning />
      <PageHead
        css={FRONT_CSS}
        meta={{ title: TITLE, fullTitle: true, description: DESCRIPTION, path: '/', image: 'home', markdown: '/llms.txt' }}
      />
      {/* sand/js/main.js points it at the question box when there is one */}
      <a className="skip" href="#main">
        Skip to the words
      </a>
      <canvas
        id="matter"
        tabIndex={0}
        role="img"
        aria-label="A scene made of coloured sand, with a steel ball. The arrow keys roll the ball."
      />

      <header>
        <a href="#p-name" className="home">
          {NAME}
        </a>
        <SiteNav />
        <div className="tools">
          <button type="button" id="sound" aria-pressed="false">
            Sound off
          </button>
          <button type="button" id="plain" aria-pressed="false">
            Text only
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        {/* Outside the panel, because a panel that moves would carry a fixed heading with it. */}
        <h1>
          Abhishek <span>Kaushik</span>
        </h1>
        <article id="p-name" className="on">
          <p className="lead">{FRONT_WORDS.line}</p>
        </article>
        <Panel id="work" />
        <Panel id="neev" />
        <Panel id="vericite" />
        <Panel id="bluehost" />
        <Panel id="curat" />
        <Panel id="trellis" />
        <Panel id="effisite" />
        <Panel id="clusterbid" />
        <article id="p-services">
          <h2>{SERVICES_HEADING}</h2>
          <p>{SERVICES_INTRO}</p>
          <ul className="list">
            {SERVICES.map((service) => (
              <li key={service.title}>
                <strong>{service.title}</strong> <span>{service.body}</span>
              </li>
            ))}
          </ul>
          <p>
            <a className="more" href={`mailto:${EMAIL}`}>
              Write to me
            </a>
          </p>
        </article>
        <article id="p-writing">
          <h2>Writing</h2>
          <ul className="titles">
            {posts.map((post) => (
              <li key={post.slug}>
                <a href={`/writing/${post.slug}`} data-post={post.title}>
                  <Title>{post.title}</Title>
                </a>
              </li>
            ))}
          </ul>
          <p>
            <a className="more" href="/writing">
              Everything I’ve written
            </a>
          </p>
        </article>
        <article id="p-about">
          <div dangerouslySetInnerHTML={{ __html: FRONT_WORDS.panels.about }} />
          <p>
            <a className="more" href="/about">
              More about me
            </a>
          </p>
        </article>
        <article id="p-contact">
          <h2>Contact</h2>
          <p>Tell me what your business does on paper today. I’ll tell you plainly whether AI would help.</p>
          <p className="mail">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>{' '}
            <button type="button" data-copy={EMAIL}>
              Copy
            </button>
          </p>
          <ul className="list">
            {PROFILES.map((profile) => (
              <li key={profile.site}>
                <a href={profile.href} rel="me">
                  {profile.handle}
                </a>
              </li>
            ))}
          </ul>
          <div className="steps" role="group" aria-label="The envelope">
            <button type="button" data-step="0">
              Closed
            </button>
            <button type="button" data-step="1">
              Open
            </button>
          </div>
          <p className="small">
            <a href="/analytics-privacy.txt" data-privacy-choices="">
              Privacy choices
            </a>
          </p>
        </article>
        <Panel id="studios" />
        <Panel id="private" />
        <article id="p-ai">
          <h2 />
          <p className="said" aria-live="polite" />
          <div className="rest" hidden>
            <p className="how small" />
            <p className="from" />
            {ai ? <p className="small">Written just now by Claude, an AI. It can be wrong.</p> : null}
          </div>
        </article>
      </main>

      <div id="dock">
        <p id="read" role="status" aria-live="polite">
          {FRONT_WORDS.hello}
        </p>
        <div id="choice" hidden />
        <form id="ask" autoComplete="off" data-ai={ai ? 'on' : undefined}>
          <label htmlFor="q" className="vh">
            Ask the sand anything
          </label>
          <input
            id="q"
            name="q"
            maxLength={200}
            enterKeyHint="go"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Ask the sand anything"
          />
          <button type="submit">Ask</button>
        </form>
        <nav aria-label="Everything it can build" dangerouslySetInnerHTML={{ __html: FRONT_WORDS.nav }} />
      </div>
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: FRONT_LAST }} suppressHydrationWarning />
      <SiteFooter />
      <script nonce={nonce} type="module" src={SAND_MAIN} />
      <VisitScripts nonce={nonce} />
    </>
  );
}
