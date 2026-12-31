import type { PageConfig } from 'next';
import { withNonce } from '@/lib/render';

/** Nothing here needs React in the browser, so none is sent (ADR-0026). */
export const config: PageConfig = { unstable_runtimeJS: false };

/** Every address no other route claims. */
export const getServerSideProps = withNonce(() => null);

export default function Nothing() {
  return null;
}
