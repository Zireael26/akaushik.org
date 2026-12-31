/**
 * Who this site is about and where else to find them. This is the only place these are written:
 * the footer, /about, the front page, the schema, llms.txt and the search answer all read it.
 */
export const NAME = 'Abhishek Kaushik';
export const EMAIL = 'hello@akaushik.org';

export type ProfileLink = { site: string; handle: string; href: string };

export const PROFILES: ReadonlyArray<ProfileLink> = [
  { site: 'GitHub', handle: 'github.com/Zireael26', href: 'https://github.com/Zireael26' },
  {
    site: 'LinkedIn',
    handle: 'linkedin.com/in/abhishek26k',
    href: 'https://www.linkedin.com/in/abhishek26k',
  },
  { site: 'X', handle: 'x.com/abhi2601k', href: 'https://x.com/abhi2601k' },
];

/** The handle X cards credit. */
export const X_HANDLE = `@${PROFILES.find((p) => p.site === 'X')!.href.split('/').at(-1)}`;
