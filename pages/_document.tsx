import { Head, Html, Main, NextScript, type DocumentProps } from 'next/document';

/**
 * The front page starts as "plain nogl", one readable document with nothing on it that needs a script. A script (sand/js/first.js) turns it into the
 * live world before the first picture, when there is a script and a graphics card to do it with.
 */
export default function Document({ __NEXT_DATA__ }: DocumentProps) {
  const front = __NEXT_DATA__.page === '/';
  return (
    <Html lang="en">
      <Head />
      <body className={front ? 'plain nogl' : undefined} data-scene={front ? 'name' : undefined} suppressHydrationWarning>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
