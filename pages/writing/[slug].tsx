import type { InferGetServerSidePropsType, PageConfig } from 'next';
import { Page } from '@/components/Page';
import { Prose } from '@/components/Prose';
import { SandPicture } from '@/components/SandPicture';
import { Title } from '@/components/Title';
import { getPost, isDraftHidden, lastChanged, relatedPosts, workFor } from '@/lib/content';
import { formatDay } from '@/lib/dates';
import { EMAIL, NAME } from '@/lib/profile';
import { getReadingTime } from '@/lib/reading-time';
import { withNonce } from '@/lib/render';
import { articleGraph, breadcrumbGraph } from '@/lib/structured-data';

/** Nothing here needs React in the browser, so none is sent (ADR-0026). */
export const config: PageConfig = { unstable_runtimeJS: false };

export const getServerSideProps = withNonce(({ params }) => {
  const slug = String(params?.slug);
  const post = getPost('writing', slug);
  if (!post || isDraftHidden(post.frontmatter)) return null;
  return {
    slug,
    fm: post.frontmatter,
    readingTime: post.frontmatter.readingTime ?? getReadingTime(post.content),
    related: relatedPosts(slug),
    work: workFor(post.frontmatter),
  };
});

export default function PostPage({
  slug,
  fm,
  readingTime,
  related,
  work,
  nonce,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <Page
      nonce={nonce}
      graphs={[articleGraph(slug, fm), breadcrumbGraph('writing', slug, fm.title)]}
      meta={{
        title: fm.title,
        description: fm.dek,
        path: `/writing/${slug}`,
        image: slug,
        hidden: fm.unlisted === true,
        published: fm.date,
        changed: lastChanged(fm),
        markdown: `/writing/${slug}.md`,
      }}
    >
      <article>
        <nav className="crumb" aria-label="Breadcrumb">
          <a href="/writing">Writing</a>
        </nav>
        <h1>
          <Title>{fm.title}</Title>
        </h1>
        <p className="lede">{fm.dek}</p>
        <p className="by">
          <a href="/about" rel="author">
            {NAME}
          </a>
          , <time dateTime={fm.date}>{formatDay(fm.date)}</time>
          {fm.updated && fm.updated !== fm.date ? (
            <>
              , updated <time dateTime={fm.updated}>{formatDay(fm.updated)}</time>
            </>
          ) : null}
          . {readingTime}.
        </p>
        <SandPicture id={slug} sizes="(min-width: 1100px) 1040px, 100vw" first />
        <Prose type="writing" slug={slug} />
        <p className="visit">
          Something wrong, or something to add? <a href={`mailto:${EMAIL}`}>Write to me</a>.
        </p>
      </article>
      <aside className="onward" aria-label="Read on">
        <section>
          <h2>Read next</h2>
          <ul>
            {related.map((post) => (
              <li key={post.slug}>
                <a href={`/writing/${post.slug}`}>
                  <Title>{post.title}</Title>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>The work behind it</h2>
          <p>
            <a href={`/work/${work.slug}`}>{work.title}</a>
            <span>{work.dek}</span>
          </p>
        </section>
      </aside>
    </Page>
  );
}
