import { Page } from './Page';
import { SandPicture } from './SandPicture';

/** What any address without a page shows, with status 404 (lib/render.ts). */
export function Lost({ nonce }: { nonce: string }) {
  return (
    <Page
      nonce={nonce}
      className="lost"
      meta={{ title: 'Not found', description: 'There is no page at this address.', path: '/', image: 'home', hidden: true }}
    >
      <SandPicture id="lost" sizes="(min-width: 1100px) 1040px, 100vw" first />
      <h1>There is no page here</h1>
      <p className="lede">The address may be old, or have a typing mistake in it.</p>
      <p>
        Try <a href="/work">the work</a>, <a href="/writing">the writing</a> or <a href="/">the front page</a>.
      </p>
    </Page>
  );
}
