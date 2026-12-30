import type { InferGetServerSidePropsType, PageConfig } from 'next';
import { Page } from '@/components/Page';
import { Prose } from '@/components/Prose';
import { SandPicture } from '@/components/SandPicture';
import { Title } from '@/components/Title';
import { getPost, getWork, getWriting, isDraftHidden } from '@/lib/content';
import { withNonce } from '@/lib/render';
import { breadcrumbGraph, caseStudyGraph } from '@/lib/structured-data';

/** Nothing here needs React in the browser, so none is sent (ADR-0026). */
export const config: PageConfig = { unstable_runtimeJS: false };

export const getServerSideProps = withNonce(({ params }) => {
  const slug = String(params?.slug);
  const post = getPost('case-studies', slug);
  if (!post || isDraftHidden(post.frontmatter)) return null;
  const work = getWork();
  const next = work[(work.findIndex((item) => item.slug === slug) + 1) % work.length]!;
  return {
    slug,
    fm: post.frontmatter,
    posts: getWriting()
      .filter((item) => item.frontmatter.work === slug)
      .slice(0, 4)
      .map((item) => ({ slug: item.slug, title: item.frontmatter.title })),
    next: { slug: next.slug, title: next.frontmatter.title, dek: next.frontmatter.dek },
  };
});

export default function WorkPage({
  slug,
  fm,
  posts,
  next,
  nonce,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <Page
      nonce={nonce}
      graphs={[caseStudyGraph(slug, fm), breadcrumbGraph('work', slug, fm.title)]}
      meta={{
        title: fm.title,
        description: fm.dek,
        path: `/work/${slug}`,
        image: slug,
        markdown: `/work/${slug}.md`,
      }}
    >
      <article>
        <nav className="crumb" aria-label="Breadcrumb">
          <a href="/work">Work</a>
        </nav>
        <h1>{fm.title}</h1>
        <p className="lede">{fm.dek}</p>
        <p className="by">{fm.role}</p>
        <SandPicture id={slug} sizes="(min-width: 1100px) 1040px, 100vw" first />
        <Prose type="case-studies" slug={slug} />
        {fm.site ? (
          <p className="visit">
            <a href={fm.site}>{fm.site.replace(/^https:\/\/(www\.)?/, '')}</a>
          </p>
        ) : null}
      </article>
      <aside className="onward" aria-label="Read on">
        {posts.length > 0 ? (
          <section>
            <h2>Posts about it</h2>
            <ul>
              {posts.map((post) => (
                <li key={post.slug}>
                  <a href={`/writing/${post.slug}`}>
                    <Title>{post.title}</Title>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <section>
          <h2>Next on the shelf</h2>
          <p>
            <a href={`/work/${next.slug}`}>{next.title}</a>
            <span>{next.dek}</span>
          </p>
        </section>
      </aside>
    </Page>
  );
}
