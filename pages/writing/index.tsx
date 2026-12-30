import type { InferGetServerSidePropsType, PageConfig } from 'next';
import { Page } from '@/components/Page';
import { SandPicture } from '@/components/SandPicture';
import { Title } from '@/components/Title';
import { getWriting } from '@/lib/content';
import { formatDay } from '@/lib/dates';
import { withNonce } from '@/lib/render';

/** Nothing here needs React in the browser, so none is sent (ADR-0026). */
export const config: PageConfig = { unstable_runtimeJS: false };

const DESCRIPTION = 'Notes on AI agents, retrieval and software for businesses that run on paper, by Abhishek Kaushik.';

export const getServerSideProps = withNonce(() => ({
  posts: getWriting().map(({ slug, frontmatter: fm, readingTime }) => ({
    slug,
    title: fm.title,
    dek: fm.dek,
    date: fm.date,
    updated: fm.updated && fm.updated !== fm.date ? fm.updated : null,
    readingTime,
  })),
}));

export default function WritingIndex({ posts, nonce }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <Page
      nonce={nonce}
      here="/writing"
      className="wide"
      meta={{ title: 'Writing', description: DESCRIPTION, path: '/writing', image: 'writing' }}
    >
      <h1>Writing</h1>
      <p className="lede">Notes from the work, last changed first.</p>
      <ul className="posts">
        {posts.map((post, i) => (
          <li key={post.slug}>
            <div>
              <h2>
                <a href={`/writing/${post.slug}`}>
                  <Title>{post.title}</Title>
                </a>
              </h2>
              <p>{post.dek}</p>
              <p className="small">
                <time dateTime={post.date}>{formatDay(post.date)}</time>
                {post.updated ? (
                  <>
                    , updated <time dateTime={post.updated}>{formatDay(post.updated)}</time>
                  </>
                ) : null}
                , {post.readingTime}
              </p>
            </div>
            <SandPicture id={post.slug} sizes="(min-width: 800px) 300px, 40vw" first={i === 0} />
          </li>
        ))}
      </ul>
    </Page>
  );
}
