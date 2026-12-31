import type { InferGetServerSidePropsType, PageConfig } from 'next';
import { Page } from '@/components/Page';
import { SandPicture } from '@/components/SandPicture';
import { getWork } from '@/lib/content';
import { withNonce } from '@/lib/render';

/** Nothing here needs React in the browser, so none is sent (ADR-0026). */
export const config: PageConfig = { unstable_runtimeJS: false };

const DESCRIPTION =
  'Seven things I build or help build: Neev, VeriCite, Bluehost AI Builder, curat.money, Trellis, EffiSite and ClusterBid.';

export const getServerSideProps = withNonce(() => ({
  work: getWork().map(({ slug, frontmatter: fm }) => ({ slug, title: fm.title, dek: fm.dek, role: fm.role })),
}));

export default function WorkIndex({ work, nonce }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <Page
      nonce={nonce}
      here="/work"
      className="wide"
      meta={{ title: 'Work', description: DESCRIPTION, path: '/work', image: 'work' }}
    >
      <h1>Work</h1>
      <p className="lede">Seven things I build or help build.</p>
      <ul className="shelf">
        {work.map((item, i) => (
          <li key={item.slug}>
            <SandPicture id={item.slug} sizes="(min-width: 800px) 45vw, 92vw" first={i === 0} />
            <h2>
              <a href={`/work/${item.slug}`}>{item.title}</a>
            </h2>
            <p>{item.dek}</p>
            <p className="small">{item.role}</p>
          </li>
        ))}
      </ul>
    </Page>
  );
}
